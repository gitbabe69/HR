var visitPosting = {
    data: [],
    grid: null,
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    IsOneStepApprovalApplicable: false,
    isOfficeWise: false,
    init: function () {
        $(document).on("click", '[data-nav = "visit-posting"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                visitPosting.compAttachDocument = data.IsApplicationFileCompulsory;
                visitPosting.IsOneStepApprovalApplicable = data.IsOneStepApprovalApplicable;
                leavePosting.isOfficeWise = data.IsOfficeWiseRecommendApprovedApplicable;

                visitPosting.create();
            });
        });
    },
    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-10',
            title: (data ? (data.Details === 3 ? data.EmployeeName : localizer("Edit Visit Posting")) : localizer("Create Visit Posting")),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-8">
                                <form class="form-visitposting">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="PEmployeeId" name="EmployeeId" data-req="true"></select>
                                            </div>
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Visit Type")}" id="VisitType" name="VisitTypeId" data-req="true"></select>
                                                <input type="hidden" name="VisitTypeName"  id="VisitTypeName" class="form-control form-control-sm"/>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-req='true' data-label="${localizer("Visit Area")}" id="VisitArea" name="VisitArea">
                                                    <option value="Domestic">${localizer('Domestic')}</option>
                                                    <option value="International">${localizer('International')}</option>
                                                </select>
                                            </div>
                                            <div class="col-md-6">
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    ${visitPosting.getVisitVehicleHtml(window.appConfig?.tenantName?.toLowerCase())}
                                                </div>
                                                <div class="col-md-6">
                                                    <input type="text" class="form-control form-control-sm" data-label="${localizer("Visit Place")}" id="VisitPlace" name="VisitPlace" data-req="true" />
                                                </div>
                                            </div>
                                        </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer("From Miti")}" Id="FromMiti" name="DateFrom" data-req="true"/>
                                            </div>
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer("To Miti")}" Id="ToMiti" name="DateTo" data-req="true"/>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">                                    
                                         <input type="text" class="form-control form-control-sm" data-val="true" data-label="${localizer("Subject")}" Id="Subject" name="Subject" data-req="true" />                                   
                                    </div>
                                    <div class="form-group">
                                        <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                    </div>`
                        ;

                    if (leavePosting.isOfficeWise) {
                            html += `
                                        <div class="form-group" id="ShowAllApproverWrapper">
                                            <div class="row">
                                                <div class="col-md-12 d-flex justify-content-end align-items-center">
                                                    <label class="checkbox checkbox-success mb-0">
                                                        <input type="checkbox" id="ShowAllApprover" data-label="${localizer("All Approvers")}" />
                                                        <span class="checkmark"></span>
                                                        All Approvers
                                                    </label>
                                                </div>
                                            </div>
                                        </div> `
                            ;

                        }

                        html += `
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommend By")}" id="RecommendBy" name="RecommendBy" data-req="true"></select>
                                            </div>
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Approved By")}" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Approved Date")}" Id="ApprovedDate" name="ApprovedDate" data-req="true" />
                                            </div>
                                            <div class="col-md-6" style="padding-top:22px">
                                            </div>
                                        </div>
                                    </div> `
                        ;


                    if (!data || data.Details !== 3) {
                        html += `
                                    <div class="form-group" >
                                        <div class="row">
                                            <div class="col-md-6">
                                                  <label for="AttachDocument" id="AttachDocument">${localizer("Choose Document")}</label>
                                                  <input type="file" data-req="true" id="File" name="Attachment">
                                            </div>
                                            <div class="col-md-6">`;
                        if (data && data.Attachment !== null) {
                            html += `
                                                <label for="AttachDocument" id="AttachDocument">${localizer("Attach Document")}</label></br>
                                                <a href="javascript:;" data-id= "${data.Attachment}" onclick="visitPosting.download(this)" class="text-success mr-2">
                                                    <i class="nav-icon fa fa-file-download"> Download</i>
                                                </a>`;
                        }
                        html += `
                                            </div>                                       
                                        </div>
                                    </div>`;
                    }   

                    if (!data || !(data.Details === 3)) {
                        html += `
                            <div class="form-group form-footer  float-right">
                                <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                            </div>`;
                    }
                    html += `</form>
                        </div>
                        <div class="col-md-4">
                            <div class="row">
                                <div class="form-group col-md-12">
                                    <div class="ibox-content">
                                        <div>
                                            <div class="progress progress-small" style="height: 5px;">
                                                <div class="progress-bar bg-success" role="progressbar" style="width: 100%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100"></div>
                                            </div>
                                            <br/>
                                            <div class="progress progress-small" style="height: 5px;">
                                                <div class="progress-bar bg-danger" role="progressbar" style="width: 100%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100"></div>
                                            </div>
                                            <div>
                                                <span class="font-bold">Days Count</span>
                                                <small class="pull-right">
                                                    <label id="daysCount" class="control-label">0</label>
                                                </small>
                                            </div>
                                            <div class="progress progress-small" style="height: 5px;">
                                                <div class="progress-bar bg-danger" role="progressbar" style="width: 100%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100"></div>
                                            </div>                        
                                        </div>
                                        <br />
                                        <div>
                                            <label class="control-label text-danger" id="lblErrorMessage"></label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                       </div>
                        `;
                }
                return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },

            onContentReady: function () {
                showLoader();
                
                let frm = _confirm.$content.find('.form-visitposting');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                if (visitPosting.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
                }

                $("#FromMiti").attr("disabled", "disabled");
                $("#ToMiti").attr("disabled", "disabled");

                //let dfDB = dashboard.actFyDB.split("-");
                let dfDB = dashboard.prevFyStart.split("-");
                visitPosting.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                visitPosting.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FromMiti").attr('data-disable-before', visitPosting.disableBefore);
                $("#FromMiti").attr('data-disable-after', visitPosting.disableAfter);
                $("#ToMiti").attr('data-disable-before', visitPosting.disableBefore);
                $("#ToMiti").attr('data-disable-after', visitPosting.disableAfter);
                common.initNpDateMask();


                $('#Title', frm).focus();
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
                        $("#daysCount").text('');
                    }
                });
                $('.miti', frm).on('change', function () {
                    visitPosting.onDateChange();
                });

                employee.getDropdown(function (response) {
                    $("#PEmployeeId", frm).loadList({
                        source: response,
                        employeeDD: true
                    });
                    if (response.length === 1) {
                        $("#PEmployeeId option:eq(1)").attr("selected", "selected");
                    }
                    //loading visitType
                    visitType.get(function (response) {
                        $("#VisitType", frm).loadList({
                            source: response
                        });
                        if (response.length === 1) {
                            $("#VisitType option:eq(1)").attr("selected", "selected");
                        }
                        //Recommender and Approver
                        $.ajax({
                            url: rootPath + "hrm/employee/getrecommenderapproverlist",
                            data: { allApprover: true },
                            success: function (response) {
                                common.parseResponse(response, function (data) {

                                    let currentOfficeId = permission.userOffice;
                                    let allApprovers = data[0].Approver;

                                    //let approverSource = leavePosting.isOfficeWise ? allApprovers.filter(x => x.OfficeId == currentOfficeId) : allApprovers;
                                    let approverSource;
                                    if (data) {
                                        approverSource = allApprovers;
                                    } else {
                                        approverSource = leavePosting.isOfficeWise ? allApprovers.filter(x => x.OfficeId == currentOfficeId) : allApprovers;
                                    }

                                    $("#RecommendBy", frm).loadList({
                                        source: data[0].Recommender,
                                        raEmployeeDD: true
                                    });
                                    if (data[0].Recommender && data[0].Recommender.length === 1) {
                                        $("#RecommendBy option:eq(1)").attr("selected", "selected");
                                    }
                                    $("#ApprovedBy", frm).loadList({
                                        source: approverSource, //data[0].Approver,
                                        raEmployeeDD: true
                                    });

                                    $("#ShowAllApprover").on("change", function () {
                                        let checked = $(this).is(":checked");
                                        $("#ApprovedBy", frm).loadList({
                                            source: checked ? allApprovers : approverSource,
                                            raEmployeeDD: true
                                        });
                                    });

                                    if (data[0].Approver && data[0].Approver.length === 1) {
                                        $("#ApprovedBy option:eq(1)").attr("selected", "selected");
                                    }
                                });

                                visitPosting.InitVisitVehicle(frm, data);

                                // populate data on edit mode
                                if (data) {
                                    data.Attachment = '';
                                    common.populateData(frm, data);
                                    visitPosting.GetDateDifference();
                                    if (data.Details === 2) {
                                        $("#FromMiti").removeAttr("disabled", "disabled");
                                        $("#ToMiti").removeAttr("disabled", "disabled");
                                    }
                                    if (data.Details === 3) {
                                        common.readonlyForm(frm);
                                    }
                                    $('#PEmployeeId').trigger('chosen:updated');
                                    $('#VisitType').trigger('chosen:updated');
                                    $('#VisitArea').trigger('chosen:updated');
                                    $('#RecommendBy').trigger('chosen:updated');
                                    $('#ApprovedBy').trigger('chosen:updated');
                                    $('#VisitVehicle').trigger('chosen:updated');
                                }
                                hideLoader();
                            }
                        });
                    });
                    
                });

                // one step Approval
                if (visitPosting.IsOneStepApprovalApplicable === true) {
                    $("#RecommendBy").closest(".col-md-6").hide();
                    $("#RecommendBy").val($("#ApprovedBy").val());
                    $("#ApprovedBy").on("change", function () {
                        $("#RecommendBy").val($(this).val());
                    })

                } else {
                    $("#RecommendBy").closest(".col-md-6").show();
                }


                //$.ajax({
                //    url: rootPath + 'hrm/visitapplication/documentnumber',
                //    success: function (response) {
                //        common.parseResponse(response, function (data) {
                //            $("#DocumentNo").val(data);
                //        });
                //    }
                //});

                $("#VisitType", frm).change(function () {
                    var visitTypeName = $("#VisitType option:selected").text();
                    $("#VisitTypeName").val(visitTypeName);
                });

                frm.submitForm({
                    //resetForm: false,
                    url: rootPath + 'hrm/visitapplication/postvisitapplication',
                    beforeSend: function () {
                        //manually entry future date as max date can be current date and lower then min date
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
                    onSuccess: function (response) {
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            visitPostinglist.layout();
                            visitPostinglist.get(function () {
                                visitPostinglist.print();
                            });
                            //$("#FromMiti").val("");
                            //$("#ToMiti").val("");
                            //$("#daysCount").text('');
                            //$("#ApprovedDate").val('');
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { VAId: response[0].Id },
                                onSuccess: function () {

                                }
                            });
                        });
                    }
                });
            }
        });
    },

    onDateChange: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();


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
            }
            else {
                visitPosting.GetDateDifference();
                visitPosting.DataExistInSelectedDate();
            }
        }
    },

    GetDateDifference: function () {
        let fromMiti = $("#FromMiti").val().trim();
        let toMiti = $("#ToMiti").val().trim();
        let engFrom = dateMiti.getDateFromMiti(fromMiti);
        let engTo = dateMiti.getDateFromMiti(toMiti);
        $("#daysCount").text('');
        $("#lblErrorMessage").text('');

        //common.initMitiMask();
        let datedifference = parseNumber(moment(engTo).diff(engFrom, 'days') + 1);
        $("#daysCount").text(datedifference);

    },

    DataExistInSelectedDate: function () {
        var fromMiti = $("#FromMiti").val();
        var toMiti = $("#ToMiti").val();
        var employeeId = $("#PEmployeeId").val();
        var id = $("#Id").val();
        $.ajax({
            url: rootPath + 'hrm/employee/countemployeeleavevisitatt',
            data: { nFromDate: fromMiti, nToDate: toMiti, EmployeeId: employeeId, vaId: id, vaReq: true },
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
                    //else if (data[0].AttendCount > 0) {
                    //    $.alert({
                    //        type: 'red',
                    //        icon: 'fas fa-exclamation',
                    //        title: '',
                    //        content: `<h4>${localizer("Already Present(Attendance) in selected date")}</h4>`
                    //    });
                    //    $("#FromMiti").val("");
                    //    $("#ToMiti").val("");
                    //    $("#TotalDays").val("");
                    //}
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
             <select multiple class="form-control form-control-sm chosen-select" data-label="${localizer("Visit Vehicle")}" data-placeholder="${localizer('-- Select --')}" id="VisitVehicle" name="VisitVehicle">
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
    InitVisitVehicle: function (frm, data) {
        const $select = $("#VisitVehicle", frm);
        const $other = $("#VisitVehicleOther", frm);

        let vehicleArray = [];
        if (data && data.VisitVehicle) {
            try {
                vehicleArray = JSON.parse(data.VisitVehicle).map(String);
                $select.val(vehicleArray);
                setTimeout(() => {
                    $select.val(vehicleArray);
                    $select.trigger("chosen:updated");
                }, 0);
            } catch (err) {
                console.error("Error parsing VisitVehicle:", err);
            }
        }

        if (data && data.VisitVehicleOther) {
            $other.val(data.VisitVehicleOther);
        } else {
            $other.val('');
        }

        function handleVisitVehicleChange() {
            let values = $select.val() || [];
      
            let isOthersSelected = values.includes("-1");
            let hasNormalSelected = values.some(v => v !== "-1" && v !== "");

            if (isOthersSelected) {
                $select.val(["-1"]);
                $("#VisitVehicle option").each(function () {
                    if ($(this).val() !== "-1") $(this).prop("disabled", true);
                });
                $other.show().attr("required", true);
            } else {
                $("#VisitVehicle option").prop("disabled", false);
                $other.hide().val("").removeAttr("required");
            }

            if (hasNormalSelected && !isOthersSelected) {
                $("#VisitVehicle option[value='-1']").prop("disabled", true);
            }

            $select.trigger("chosen:updated");
        }

        $select.off("change").on("change", handleVisitVehicleChange);

        if (data) {
            handleVisitVehicleChange();
        }
    },

    download: function (ctx) {
        var file = $(ctx).attr('data-id');
        let filePath = getFilePath(file);
        $(ctx).attr({ target: '_blank', href: filePath });
    }
};
$(document).ready(function () {
    visitPosting.init();
});




