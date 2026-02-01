var visitApplication = {
    data: [],
    popup: null,
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    isDayLimit: false,
    IsOneStepApprovalApplicable: false,
    limitDaysNo: 0,
    init: function () {
        $(document).on('click', '[data-nav="visit-application"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                visitApplication.isDayLimit = data.IsApplicationReqtDayLimitApplicable;
                visitApplication.compAttachDocument = data.IsApplicationReqtFileCompulsory;
                visitApplication.IsOneStepApprovalApplicable = data.IsOneStepApprovalApplicable;
                if (data.IsApplicationReqtDayLimitApplicable) {
                    generalSetting.get(function (data) {
                        visitApplication.limitDaysNo = data.GeneralData[0].AppReqtDayLimit;
                        visitApplication.IsOneStepApprovalApplicable = data.IsOneStepApprovalApplicable;
                        visitApplication.create();
                    });
                }
                else {
                    visitApplication.create();
                }
            });
        });
    },
    create: function (data) {
        let _content = $.confirm({
            closeIcon: true,
            type: 'purple',
            columnClass: 'col-md-12',
            title: localizer("Visit Application"),
            content: function () {
                let html = ``;
                {
                    html += `<div class="row col-md-12">
                                <div class="col-md-5">
                                    <form class='form-visit-application'>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <input type="hidden" id="Id" name="Id" data-val="true"/>
                                                    <select class="form-control form-control-sm chosen-select" data-req='true' data-label="${localizer("Visit Area")}" id="VisitArea" name="VisitArea">
                                                        <option value="Domestic">${localizer('Domestic')}</option>
                                                        <option value="International">${localizer('International')}</option>
                                                    </select>
                                                </div>
                                                <div class="col-md-6">
                                                    <select class="form-control form-control-sm chosen-select" data-req="true" data-label="${localizer("Visit Type")}" id="VisitType" name="VisitTypeId"></select>
                                                    <input type="hidden" name="VisitTypeName"  id="VisitTypeName" class="form-control form-control-sm"/>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                               <div class="col-md-6">
                                                 ${visitApplication.getVisitVehicleHtml(window.appConfig?.tenantName?.toLowerCase())}
                                                </div>
                                                <div class="col-md-6">
                                                    <input type="text" class="form-control form-control-sm" data-label="${localizer("Visit Place")}" id="VisitPlace" name="VisitPlace" data-req="true" />
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <input type="text" class=" mask-miti form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer("From Miti")}" id="FromMiti" name="DateFrom"/>
                                                </div>
                                                <div class="col-md-6">
                                                    <input type="text" class=" mask-miti form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer("To Miti")}" id="ToMiti" name="DateTo"/>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <input type="number" class="form-control form-control-sm" data-label="${localizer("Total Days")}" id="TotalDays" readonly="readonly" />
                                                </div>
                                                <div class="col-md-6">
                                                    <Select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommended By")}" data-req="true" id="RecommendBy" name="RecommendBy"></select>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-12">
                                                    <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <label id="AttachDocument" for="AttachDoccument">${localizer("Attach Document")}</label><br>
                                                    <input type="file" data-req="true" id="File" name="Attachment" />
                                                </div>
                                            </div>
                                        </div>
                                        <div class="mb-4 float-right form-group form-footer ">
                                            <button type="submit" class="btn btn-sm btn-primary">${localizer("Save")}</button>
                                            <button type="button" data-dismiss="modal" class="btn btn-sm btn-secondary">${localizer("Close")}</button>
                                        </div>
                                    </form>
                                </div>
                                <div class="col-md-7">
                                    <div class="card">
                                        <div class="card-header">
                                            <h4 class="card-title">${localizer("Previous Visits")}</h4>
                                        </div>
                                        <div class="card-body">
                                            <div id="prevVisit"></div>
                                        </div>
                                    </div>
                                </div>
                            </div> `;
                }
                return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: 'Close',
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _content.$content.find('.form-visit-application');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $(".downloadAttachment").hide();

                if (visitApplication.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
                }

                visitType.get(function (response) {
                    $("#VisitType", frm).loadList({
                        source: response,
                    });
                    if (response.length === 1) {
                        $("#VisitType option:eq(1)").attr("selected", "selected");
                        $("#FromMiti").removeAttr("disabled", "disabled");
                        $("#ToMiti").removeAttr("disabled", "disabled");
                    }
                    // recommender loading
                    $.ajax({
                        url: rootPath + 'hrm/employee/getrecommenderapproverlist',
                        success: function (response) {
                            common.parseResponse(response, function (data) {
                                $("#RecommendBy", frm).loadList({
                                    source: data[0].Recommender,
                                    raEmployeeDD: true
                                });
                                if (data[0].Recommender && data[0].Recommender.length === 1) {
                                    $("#RecommendBy option:eq(1)").attr("selected", "selected");
                                }
                            });
                        }
                    });
                });

                //$.ajax({
                //    url: rootPath + 'hrm/visitapplication/documentnumber',
                //    success: function (response) {
                //        common.parseResponse(response, function (data) {
                //            $("#DocumentNo").val(data);
                //        });
                //    }
                //});
            },
            onContentReady: function () {
                visitApplication.popup = _content.$content;
                visitApplication.getPrevious();

                let frm = _content.$content.find('.form-visit-application');
                common.validateForm(frm);
                $("#FromMiti").attr("disabled", "disabled");
                $("#ToMiti").attr("disabled", "disabled");

                let dfDB = dashboard.actFyDB.split("-");
                visitApplication.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                visitApplication.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FromMiti").attr('data-disable-before', visitApplication.disableBefore);
                $("#FromMiti").attr('data-disable-after', visitApplication.disableAfter);
                $("#ToMiti").attr('data-disable-before', visitApplication.disableBefore);
                $("#ToMiti").attr('data-disable-after', visitApplication.disableAfter);

                if (visitApplication.isDayLimit === true && visitApplication.limitDaysNo > 0) {
                    let td = new Date();
                    td.setDate(td.getDate() - visitApplication.limitDaysNo);

                    let todayMiti = dateMiti.getMiti(td);
                    let tmDb = todayMiti.split("-");
                    visitApplication.disableBefore = tmDb[0].trim() + '-' + tmDb[1].trim() + '-' + tmDb[2].trim();
                    $("#FromMiti").attr('data-disable-before', visitApplication.disableBefore);
                    $("#ToMiti").attr('data-disable-before', visitApplication.disableBefore);
                }

                common.initNpDateMask();


                $('.miti', frm).on('change', function () {
                    visitApplication.onDateChange();
                });

                $("#VisitVehicle").on("change", function () {
                    let $select = $(this);
                    let values = $select.val() || [];

                    let isOthersSelected = values.includes("-1");
                    let hasNormalSelected = values.some(v => v !== "-1" && v !== "");

                    if (isOthersSelected) {
                        $select.val(["-1"]);
                        $("#VisitVehicle option").each(function () {
                            if ($(this).val() !== "-1") {
                                $(this).prop("disabled", true);
                            }
                        });

                        $("#VisitVehicleOther").show().attr("required", true);
                    } else {

                        $("#VisitVehicle option").prop("disabled", false);
                        $("#VisitVehicleOther").hide().val("").removeAttr("required");
                    }

                    if (hasNormalSelected && !isOthersSelected) {
                        $("#VisitVehicle option[value='-1']").prop("disabled", true);
                    }

                    $select.trigger("chosen:updated");
                });

                $("#VisitType", frm).on("change", function () {
                    if ($("#VisitType").val() > 0) {
                        $("#FromMiti").removeAttr("disabled", "disabled");
                        $("#ToMiti").removeAttr("disabled", "disabled");
                    }
                    else {
                        $("#FromMiti").attr("disabled", "disabled");
                        $("#ToMiti").attr("disabled", "disabled");
                        $("#FromMiti").val("");
                        $("#ToMiti").val("");
                        $("#TotalDays").val("");
                    }
                });

                $("#VisitType", frm).change(function () {
                    var visitTypeName = $("#VisitType option:selected").text();
                    $("#VisitTypeName").val(visitTypeName);
                });


                frm.submitForm({
                    beforeSend: function () {
                        var frommiti = $("#FromMiti").val();
                        var tomiti = $("#ToMiti").val();
                        if (frommiti > tomiti) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: `${localizer("Error")}`,
                                content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                            });
                            return false;
                        }
                        return true;
                    },
                    url: rootPath + 'hrm/visitapplication/postvisitapplication',
                    onSuccess: function (response) {
                        common.parseResponse(response, function (response) {
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { VAId: response[0].Id },
                                type: 'post',
                                onSuccess: function () {

                                }
                            });
                        });
                        visitApplication.getPrevious();
                        _content.close();
                    }
                });
            },

        });
    },

    onDateChange: function () {
        visitApplication.GetDateDifference();
        visitApplication.DataExistInSelectedDate();
    },

    GetDateDifference: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();

        //var datefrom = fromMiti.split("-");
        //visitApplication.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        //$("#ToMiti").attr('data-disable-before', visitApplication.disableBefore);
        //common.initNpDateMask();

        if (fromMiti !== "" && toMiti !== "") {
            let _frommiti = fromMiti.replaceAll("-", "");
            let _toMiti = toMiti.replaceAll("-", "");
            if (_frommiti > _toMiti) {
                $.alert({
                    type: 'red',
                    icon: 'fas fa-exclamation',
                    title: `${localizer("Error")}`,
                    content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                });
                $("#FromMiti").val('');
                $("#ToMiti").val('');
                visitApplication.popup.find("#TotalDays").val("");
                //visitApplication.popup.find("#ToMiti").val("");
                //return false;
            }

            else {
                let engFrom = dateMiti.getDateFromMiti(fromMiti);
                let engTo = dateMiti.getDateFromMiti(toMiti);
                visitApplication.popup.find("#TotalDays").val(parseNumber(moment(engTo).diff(engFrom, 'days') + 1));
                return true;
            }
        }
        //else {
        //    visitApplication.popup.find("#TotalDays").val("");
        //    return false;
        //}
    },

    DataExistInSelectedDate: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();
        let id = $("#Id").val();
        if (fromMiti !== "" && toMiti !== "") {
            $.ajax({
                url: rootPath + 'hrm/employee/countemployeeleavevisitatt',
                data: { nFromDate: fromMiti, nToDate: toMiti, vaId: id, vaReq: true },
                success: function (response) {
                    common.validateResponse(response);
                    common.parseResponse(response, function (data) {
                        if (data[0].LeaveCount > 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer("Selected date already taken in Leave Application")}</h4>`
                            });
                            $("#FromMiti").val("");
                            $("#ToMiti").val("");
                            $("#TotalDays").val("");
                        }
                        else if (data[0].VisitCount > 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer("Selected date already include in Visit Application")}</h4>`
                            });
                            $("#FromMiti").val("");
                            $("#ToMiti").val("");
                            $("#TotalDays").val("");
                        }
                        else if (data[0].AttendCount > 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer("Already Present(Attendance) in selected date")}</h4>`
                            });
                            $("#FromMiti").val("");
                            $("#ToMiti").val("");
                            $("#TotalDays").val("");
                        }
                        else if (data[0].LeaveInProcessCount > 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer('Selected date already include in Leave Application for process')}</h4>`
                            });
                            leaveApplication.PutEmptyValue();
                        }
                        else if (data[0].VisitInProcessCount > 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer('Selected date already include in Visit Application for process')}</h4>`
                            });
                            leaveApplication.PutEmptyValue();
                        }
                    });
                }
            });
        }
    },

    getPrevious: function () {
        $.ajax({
            url: rootPath + 'hrm/visitapplication/getemployeevisitapplication',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    visitApplication.data = response;
                    visitApplication.data.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                    });

                    visitApplication.popup.find('#prevVisit').dxDataGrid({
                        dataSource: visitApplication.data,
                        columnAutoWidth: true,
                        allowColumnResizing: true,
                        columnChooser: {
                            enabled: true,
                            mode: "select"
                        },
                        columns: [
                            {
                                dataField: "DisplayDocNo",
                                caption: localizer("Document No."),
                                visible: false,
                            },
                            {
                                dataField: "VisitTypeName",
                                caption: localizer("Visit Type"),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append(options.data.VisitTypeName).on("click", function () {
                                            visitApplication.edit(options.data);
                                        }).appendTo(cellInfo);
                                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="visitApplication.edit(this)" class="text-primary mr-2">${options.data.VisitTypeName}</a>`)
                                    }
                                    else {
                                        $(cellInfo).append(`${options.data.VisitTypeName}`);
                                    }
                                },
                                width: 'auto'
                            },
                            {
                                dataField: "DateFrom",
                                caption: localizer("Start Date"),
                                width: 'auto'
                            },
                            {
                                dataField: "DateTo",
                                caption: localizer("End Date"),
                                width: 'auto'
                            },
                            {
                                dataField: "TotalDays",
                                caption: "#",
                                width: 'auto'
                            },
                            {
                                dataField: 'Remarks',
                                caption: localizer("Remarks"),
                                width: 'auto',
                                visible: false
                            },
                            {
                                dataField: "RecommendByName",
                                caption: localizer("Recommend By"),
                                width: 'auto',
                                visible: false
                            },
                            {
                                dataField: "RecommendStatus",
                                caption: localizer("Recommend Status"),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                    }
                                    else if (options.data.RecommendStatus === 2) {
                                        $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                    }
                                    else if (options.data.RecommendStatus === 3) {
                                        $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                    }
                                },
                                width: '80'
                            },
                            {
                                dataField: "ApprovedStatus",
                                caption: localizer('Approved Status'),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.ApprovedStatus === 1) {
                                        $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                    }
                                    else if (options.data.ApprovedStatus === 3) {
                                        $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                    }
                                },
                                width: '80'
                            },
                            {
                                dataField: "Id",
                                caption: localizer("Action"),
                                alignment: 'left',
                                width: 'auto',
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold text-danger"></i>').on("click", function () {
                                            visitApplication.delete(options.data);
                                        }).appendTo(cellInfo);
                                        // $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" onclick="visitapplication.delete(this)" class="text-danger mr-2"><i class="nav-icon i-close-window font-weight-bold"></i></a>`);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        $(cellInfo).append(`<i class="fas fa-check text-success"></i>&nbsp;&nbsp;&nbsp;`);

                                        if (options.data.IsLeaveAndVisitPrintApplicable === true) {
                                            $("<a />").attr("href", "javascript:void(0)").append('<i class="fas fa-print"></i>').on("click", function () {
                                                visitApplication.print(options.data)
                                            }).appendTo(cellInfo);
                                        }
                                    }


                                    if (options.data.Attachment !== null) {
                                        $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                            visitApplication.download(options.data);
                                        }).appendTo(cellInfo);
                                    }
                                }
                            }
                        ],
                        paging: {
                            pageSize: 8
                        },
                        pager: {
                            showInfo: true
                        }
                    });
                    hideLoader();
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(visitApplication.data, ctx.Id);
        let frm = $(".form-visit-application");
        common.populateData(frm, data);
        if (data.Attachment) {
            $(".AttachDocument").attr("data-id", data.Attachment);
            $(".downloadAttachment").show();
        }
        visitApplication.GetDateDifference();
        $('#VisitType').trigger('chosen:updated');
        $('#VisitArea').trigger('chosen:updated');
        $('#RecommendBy').trigger('chosen:updated');
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/visitapplication/deletevisitapplication/' + ctx.Id, ctx.VisitTypeName,
            function () {
                visitApplication.getPrevious();
            });
    },

    print: function (ctx) {

        $.ajax({
            url: rootPath + 'hrm/visitapplication/getprintvisit',
            data: { Id: ctx.Id },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    let printDatas = response[0];
                    printDatas.DateFrom = dateMiti.getMiti(printDatas.DateFrom);
                    printDatas.DateTo = dateMiti.getMiti(printDatas.DateTo);
                    printDatas.CreatedDate = dateMiti.getMiti(printDatas.CreatedDate);
                    printDatas.RecommendDate = printDatas.RecommendDate != '' ? dateMiti.getMiti(printDatas.RecommendDate): '';
                    printDatas.ApprovedDate = printDatas.ApprovedDate != '' ? dateMiti.getMiti(printDatas.ApprovedDate) : '';
                    let html = ``;
                    html += `<div class="page-header" style="text-align: center;font-family: kalimati">
								<div class="header" style="text-align:center;top:0;left:0;bottom: 0;width: 100%;text-align: center;">
								<div style="display:flex; justify-content:space-between;">
                                   <div style="position: absolute;"><img src="/common/images/gov-logo.jpg" height="150"></div>
									<div style="text-align:center;flex-grow: 5;">
                                        <p style="margin:0px; padding:0px;">अनुसूची ३</p>
                                        <p style="margin:0px; padding:0px;">(नियम ३ को उप-नियम ४) सँग सम्बन्धित</p>
										<h2 style="margin:0px; padding:0px;font-size:50px;">${printDatas.OfficeTitle}</h2>
										<h4 style="margin:0px;padding:0px;font-size:30px;">${printDatas.OfficeSubtitle1 == null ? '' : printDatas.OfficeSubtitle1}</h3>
										<p style="margin:0px; padding:0px;font-size:20px;">${printDatas.OfficeSubtitle2 == null ? '' : printDatas.OfficeSubtitle2}</p>
										<p style="margin:0px; padding:0px;color:#FF0000">कार्यालय कोड नं.: ${printDatas.OfficeCode}</p>
										<p style="margin:0px; padding:0px;color:#FF0000">${printDatas.VisitArea} भ्रमण आदेश </p>
									</div>
                                     <div ><img src="/common/images/gov-logo.jpg" width="150" height:"150" style="margin-right:20px;"></div>
							</div>
							<div style="display: flex; justify-content: space-between; margin-bottom:0;">
                                    <div style="text-align: left; margin-top: 70px; flex-grow: 5">
                                        <p style="margin: 0; padding: 0; font-family: kalimati; text-align: left; font-size: 18px">
                                                १) भ्रमण गर्ने पदाधिकारी वा कर्मचारीको नाम : ${printDatas.EmployeeName}<br />
												२) पद :  ${printDatas.DesignationName}<br />
												३) कार्यालय : ${printDatas.OfficeName}<br />
												४) भ्रमण गर्ने स्थान (बिदेश भए मुलुक र शहर खुलाउने) : ${printDatas.VisitPlace}<br />
												५) भ्रमणको उदेश्य : ${printDatas.VisitPurpose}<br />
												६) भ्रमण गर्ने अवधि : ${printDatas.DateFrom} देखि ${printDatas.DateTo} सम्म<br />
												७) भ्रमण गर्ने साधन : ${printDatas.VisitVehicleName}<br />
												८) भ्रमण निमित्त माग गरेको पेश्की रकम : ...........................
                                        </p>
                                    </div>
                                    <div style="text-align:right; flex-grow: 2">
                                        <p style="margin: 0; padding: 0; font-family: kalimati; text-align: right; font-size: 18px;">
                                            आदेश नं. : ${printDatas.DocumentNo}<br />
                                            मिति : ${(printDatas.CreatedDate > printDatas.RecommendDate ? printDatas.RecommendDate : printDatas.CreatedDate)}
                                        </p>
                                        <div>
                                        </div>
                                    </div>
                                </div><br/>`;

                    html += `<div style="display: flex; justify-content: space-between; margin-bottom:0;">
									<p style="text-align:left; margin-top:0;font-size:20px;"><u>भ्रमण सम्बन्धी  अन्य आवश्यक विवरण</u>:</p>
								</div>
                                <div style="display: flex; justify-content: space-between; margin-bottom:0; font-family: kalimati;">
									<div style="text-align:left; margin-top:70px;">
										<p style="font-size:18px">
                                            .............................<br/>
											भ्रमण गर्ने कर्मचारीको<br/>
                                            ${printDatas.EmployeeName}<br/>
                                            मिति : ${(printDatas.CreatedDate > printDatas.RecommendDate ? printDatas.RecommendDate : printDatas.CreatedDate)}
										</p>
									</div>`;
                            if (!visitApplication.IsOneStepApprovalApplicable) {
                                html += `   <div style="text-align:left;margin-top:70px;">
                                            <p style="font-size:18px;">
                                                .............................<br />
                                                सिफारिश गर्ने पदाधिकारी<br />
                                                ${printDatas.ReEmp}<br />
                                                मिति : ${printDatas.RecommendDate}
                                            </p>
                                        </div>`;
                            }
                            else {
                                html += `   <div style="text-align:left;margin-top:70px;">
                                            <p style="font-size:18px;">
                                                .............................<br />
                                                सिफारिश गर्ने पदाधिकारी<br />
                                                &nbsp;<br />
                                                मिति : ${printDatas.RecommendDate}
                                            </p>
                                        </div>`;
                            }

							html +=`<div style="text-align:right;margin-top:70px;">
                                        <p style="font-size:18px;">
                                             .............................<br/>
											स्वीकृत गर्ने पदाधिकारी<br/>
                                            ${printDatas.ApEmp}<br/>
                                            मिति : ${printDatas.ApprovedDate}
                                        </p>
									</div>
								</div>
                                <p>====================================================================================================================================</p>
                                <div>
                                    <p style="text-align:center;margin-top:20px;font-size:20px;">(आर्थिक प्रशासन शाखाको प्रयोजनका लागि)</p>
                                    <p style="text-align:center;margin-top:10px;font-size:25px;"><u>भ्रमण खर्च</u></p>
                                    <p style="font-size:20px;">बजेट नं. ..................................................बाट नगद/चेक नं. .........................................रु.............................

									अक्षरेपी ...................................................................................................................................दिईएको छ ।
                                    </p>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-bottom:0;">
									<div style="text-align:left; margin-top:70px;">
										<p style="font-size:18px;">
											बुझिलिनेको सही.............................<br/>
											नाम थर: ${printDatas.EmployeeName}<br/>
                                            ${globalSetting.data.PrintDateInVisitApplicationReport ? `मिति :` : ``}
										</p>
									</div>
									<div style="text-align:left;margin-top:70px;">
                                        <p style="font-size:18px;">
                                            .............................<br/>
											(आर्थिक प्रशासन शाखा)<br/>
											${globalSetting.data.PrintDateInVisitApplicationReport ? `मिति :` : ``}
                                        </p>
									</div>
								</div>
                            </div>
                        </div>`;
                    $(html).printThis({ importCSS: false });
                });
            }
        });
    },
    getVisitVehicleHtml: function (tenant) {
        //const tenant = window.appConfig?.tenantName?.toLowerCase();
        if (tenant === "barahachhetra") {
            return `
            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Visit Vehicle")}" id="VisitVehicle" name="VisitVehicle">
                <option value="">${localizer("-- Select --")}</option>
                <option value="1">${localizer("सरकारी सवारी साधन")}</option>
                <option value="2">${localizer("सार्वजनिक बस / ट्याक्सी / जिप")}</option>
                <option value="3">${localizer("भाडामा लिएको")}</option>
                <option value="4">${localizer("हवाईजहाज/हायेस")}</option>
                <option value="5">${localizer("व्यक्तिगत सवारी साधन(कार/मोटरसाईकल)")}</option>
            </select>`;
        } else {
            return `
             <Select multiple class="form-control form-control-sm chosen-select" data-label="${localizer("Visit Vehicle")}" data-placeholder="${localizer("-- Select --")}" id="VisitVehicle" name="VisitVehicle">
                <option value="1">${localizer("सरकारी सवारी साधन")}</option>
                <option value="2">${localizer("सार्वजनिक बस / ट्याक्सी / जिप")}</option>
                <option value="3">${localizer("भाडामा लिएको")}</option>
                <option value="4">${localizer("हवाईजहाज")}</option>
                <option value="5">${localizer("व्यक्तिगत सवारी साधन(कार/मोटरसाईकल)")}</option>
                <option value="-1">${localizer("Others")}</option>
           </select>

           <textarea class="form-control form-control-sm mt-2" id="VisitVehicleOther" name="VisitVehicleOther"  placeholder="${localizer("Specify other vehicle")}" style="display:none;"> </textarea>

           `;
        }
    },


    //Deumai print

    //print: function (ctx) {

    //    $.ajax({
    //        url: rootPath + 'hrm/visitapplication/getprintvisit',
    //        data: { Id: ctx.Id },
    //        success: function (response) {
    //            common.parseResponse(response, function (response) {
    //                let printDatas = response[0];
    //                printDatas.DateFrom = dateMiti.getMiti(printDatas.DateFrom);
    //                printDatas.DateTo = dateMiti.getMiti(printDatas.DateTo);
    //                printDatas.CreatedDate = dateMiti.getMiti(printDatas.CreatedDate);
    //                printDatas.ApprovedDate = dateMiti.getMiti(printDatas.ApprovedDate);

    //                let html = ``;
    //                html += `<div class="page-header" style="text-align: center;font-family: kalimati">
				//				<div class="header" style="text-align:center;top:0;left:0;bottom: 0;width: 100%;text-align: center;">
				//				<div style="display:flex; justify-content:space-between;">
				//					<div>										
				//					</div>
				//					<div style="text-align:center;flex-grow: 5;">
				//						<h2 style="margin-top:0; padding:0;font-size:30px">${printDatas.OfficeTitle}</h2>
				//						<h3 style="margin-top:-20px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;font-size:30px">${printDatas.OfficeSubtitle1 == null ? '' : printDatas.OfficeSubtitle1}</h3>
				//						<h3 style="margin-top:-12px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;font-size:30px">${printDatas.OfficeSubtitle2 == null ? '' : printDatas.OfficeSubtitle2}</h3>
				//						<p style="margin-top:-8px;margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-size:30px">कार्यालय कोड नं.: ${printDatas.OfficeCode}</p>
				//						<p style="margin-top:-10px;margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-size:30px">अन्तरदेशीय / अन्तराष्ट्रिय भ्रमण आदेश </p>
				//					</div>
				//					<div style="width:14%" >
    //                                    <p>म.ले.प.फारम नं:२२३<br/>साबिकको फारम नं:३</p>
				//					</div>
				//			</div>
				//			<div style="display: flex; justify-content: space-between; margin-bottom:0;">
    //                                <div style="text-align: left; margin-top: 70px; flex-grow: 5">
    //                                    <p style="margin: 0; padding: 0; font-family: kalimati; text-align: left; font-size: 18px">
    //                                        कर्मचारी संकेत नं : ${printDatas.EmployeeNo == null ? '' : printDatas.EmployeeNo}<br />
    //                                        भ्रमण गर्ने पदाधिकारी वा कर्मचारीको नाम : ${printDatas.EmployeeName}<br />
    //                                        पद :  ${printDatas.DesignationName}<br />
    //                                        कार्यालय : ${printDatas.OfficeName}<br />
    //                                        भ्रमण गर्ने स्थान (बिदेश भए मुलुक र शहर खुलाउने) : ${printDatas.VisitPlace}<br />
    //                                        भ्रमणको उदेश्य : ${printDatas.VisitPurpose}<br />
    //                                        भ्रमण गर्ने अवधि : ${printDatas.DateFrom} देखि ${printDatas.DateTo} सम्म<br />
    //                                        भ्रमण गर्ने साधन : ${printDatas.VisitVehicleName}<br />
    //                                        भ्रमण निमित्त माग गरेको पेश्की रकम : ...........................
    //                                    </p>

    //                                </div>
    //                                <div style="text-align:right; flex-grow: 2">
    //                                    <p style="margin: 0; padding: 0; font-family: kalimati; text-align: right; font-size: 18px;">
    //                                        आदेश नं. : ${printDatas.DocumentNo}<br />
    //                                        मिति : ${printDatas.CreatedDate}
    //                                    </p>
    //                                    <div>
    //                                    </div>
    //                                </div>
    //                            </div><br/>
				//				<div style="display: flex; justify-content: space-between; margin-bottom:0;">
				//					<p style="text-align:left; margin-top:0;font-size:25px;"><u>भ्रमण सम्बन्धी  अन्य आवश्यक विवरण</u></p>
				//				</div>
    //                            <div style="display: flex; justify-content: space-between; margin-bottom:0;">
				//					<div style="text-align:left; margin-top:70px;">
				//						<p style="margin:0; padding:0;text-align:left;font-size:18px">
				//							.............................<br/>
    //                                        भ्रमण गर्ने पदाधिकारी<br/>
    //                                        मिति : 
				//						</p>
				//					</div>
				//					<div style="text-align:right;margin-top:70px;">
    //                                    <p style="font-size:18px;">
    //                                        .............................<br/>
    //                                        भ्रमण स्वीकृत गर्ने पदाधिकारी <br/>
    //                                        मिति : ${printDatas.ApprovedDate}
    //                                    </p>
				//					</div>
				//				</div>
    //                            <p>====================================================================================================================================</p>
				//			</div>
    //                    </div>`;
    //                $(html).printThis({ importCSS: false });
    //            });
    //        }
    //    });
    //},

    download: function (ctx) {
        var fileName = getFinalfilePath(ctx.Attachment);
        window.open(fileName, '_blank');
    }

};

$(document).ready(function () {
    globalSetting.get()
    visitApplication.init();
});


