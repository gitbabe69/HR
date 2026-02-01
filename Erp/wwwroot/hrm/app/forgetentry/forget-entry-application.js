var forgetEntryApplication = {
    popup: null,
    data: [],
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    isDayLimit: false,
    limitDaysNo: 0,
    init: function () {
        $(document).on('click', '[data-nav="forget-entry-application"]', function (e) {
            //common.activateNav('[data-nav="forget-entry-application"]');
            e.preventDefault();
            globalSetting.get(function (data) {
                forgetEntryApplication.isDayLimit = data.IsApplicationReqtDayLimitApplicable;
                forgetEntryApplication.compAttachDocument = data.IsApplicationReqtFileCompulsory;
                if (data.IsApplicationReqtDayLimitApplicable) {
                    generalSetting.get(function (data) {
                        forgetEntryApplication.limitDaysNo = data.GeneralData[0].AppReqtDayLimit
                        forgetEntryApplication.create();
                    });
                }
                else {
                    forgetEntryApplication.create();
                }
            });

            //forgetEntryApplication.create();
            
        });
    },
    create: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Create Forget Entry Application"),
            content: function () {
                let html = ``;
                {
                    html = `<div class="row col-md-12">
                            <div class="col-md-5">
                                <form class="form-forgetEntryApplication">
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="hidden" name="Id" id="Id" data-val="true">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Check Type")}" id="CheckType" name="CheckType" data-req="true">
                                                    <option value="">${localizer("-- Select --")}</option>
                                                    <option value="1">${localizer("Check In")}</option>
                                                    <option value="2">${localizer("Check Out")}</option>
                                                    <option value="3">${localizer("Break In")}</option>
                                                    <option value="4">${localizer("Break Out")}</option>
                                                </select>
                                            </div>
                                            <div class="col-md-6">
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Forgot Date")}" id="ForgotDate" name="ForgotDate" data-req="true" />
                                            </div>
                                            <div class="col-md-6">
                                              <input type="time" class="form-control" data-label="${localizer("Forgot Time")}" id="ForgotTime" name="ForgotTime"  data-val="true" data-req="true" />
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommend By")}" id="RecommendBy" name="RecommendBy" data-req="true"></select>
                                            </div>
                                            <div class="col-md-6">
                                                 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-12">
                                                <textarea class="form-control form-control-sm" data-label="${localizer("Reason")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <label id="AttachDocument" for="AttachDoccument">${localizer("Attach Document")}</label><br>
                                                <input type="file" data-req="true" id="File" name="Attachment"/>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="mb-4 float-right form-group form-footer">
                                        <button type="submit" class="btn btn-primary btn-sm">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                            <div class="col-md-7">
                                <div class="card">
                                    <div class="card-header">
                                        <h4 class="card-title">${localizer("Previous Forget Entries")}</h4>
                                    </div>
                                    <div class="card-body">
                                        <div id="prevForgetEntry"></div>
                                    </div>
                                </div>
                            </div>
                        </div>`;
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
            onOpenBefore: function () {
                showLoader();
                let frm = _confirm.$content.find('.form-forgetEntryApplication');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                $(".downloadAttachment").hide();

                if (forgetEntryApplication.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
                }

                //let dfDB = dashboard.actFyDB.split("-");
                //forgetEntryApplication.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                //let date = new Date();
                //let currentdate = date.setDate(date.getDate());
                //let currentMiti = dateMiti.getMiti(currentdate);
                //let daMiti = currentMiti < dashboard.actFyDA ? currentMiti : dashboard.actFyDA;
                //let dfDA = daMiti.split("-");
                //forgetEntryPosting.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                //$("#ForgotDate").attr('data-disable-before', forgetEntryApplication.disableBefore);
                //$("#ForgotDate").attr('data-disable-after', forgetEntryApplication.disableAfter);

                //common.initNpDateMask();

                // recommender loading
                $.ajax({
                    url: rootPath + "hrm/employee/getrecommenderapproverlist",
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
            },
            onContentReady: function () {
                forgetEntryApplication.popup = _confirm.$content;
                forgetEntryApplication.getPrevious();

                let frm = _confirm.$content.find('.form-forgetEntryApplication');
                common.validateForm(frm);

                let dfDB = dashboard.actFyDB.split("-");
                forgetEntryApplication.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                forgetEntryApplication.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#ForgotDate").attr('data-disable-before', forgetEntryApplication.disableBefore);
                $("#ForgotDate").attr('data-disable-after', forgetEntryApplication.disableAfter);

                if (forgetEntryApplication.isDayLimit === true && forgetEntryApplication.limitDaysNo > 0) {
                    let td = new Date();
                    td.setDate(td.getDate() - forgetEntryApplication.limitDaysNo);

                    let todayMiti = dateMiti.getMiti(td);
                    let tmDb = todayMiti.split("-");
                    forgetEntryApplication.disableBefore = tmDb[0].trim() + '-' + tmDb[1].trim() + '-' + tmDb[2].trim();
                    $("#ForgotDate").attr('data-disable-before', forgetEntryApplication.disableBefore);
                }

                common.initNpDateMask();

                frm.submitForm({
                    url: rootPath + 'hrm/forgetentryapplication/postforgetentryapplication',
                    onSuccess: function (response) {
                        common.parseResponse(response, function (response) {
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { FEId: response[0].Id },
                                type: 'post',
                                onSuccess: function () {

                                }
                            });
                        });
                        forgetEntryApplication.getPrevious();
                        _confirm.close();
                    }
                });
            }
        });
    },

    getPrevious: function () {
        $.ajax({
            url: rootPath + 'hrm/forgetentryapplication/getemployeeforgetentryapplication',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    forgetEntryApplication.data = response;
                    forgetEntryApplication.data.forEach(function (val) {
                        val.ForgotDate = dateMiti.getMiti(val.ForgotDate);
                    });

                    forgetEntryApplication.popup.find('#prevForgetEntry').dxDataGrid({
                        dataSource: forgetEntryApplication.data,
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
                                dataField: "CheckType",
                                caption: localizer("Check Type"),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append(options.data.CheckType === 1 ? localizer("Check In") : options.data.CheckType === 2 ? localizer("Check Out") : options.data.CheckType === 3 ? localizer("Break In") : localizer("Break Out")).on("click", function () {
                                            forgetEntryApplication.edit(options.data);
                                        }).appendTo(cellInfo);
                                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="forgetEntryApplication.edit(this)" class="text-primary mr-2">${options.data.CheckType === 1 ? localizer("Check In") : options.data.CheckType === 2 ? localizer("Check Out") : options.data.CheckType === 3 ? localizer("Break In") : localizer("Break Out")}</a>`)
                                    }
                                    else {
                                        $(cellInfo).append(`${options.data.CheckType === 1 ? localizer("Check In") : options.data.CheckType === 2 ? localizer("Check Out") : options.data.CheckType === 3 ? localizer("Break In") : localizer("Break Out")}`);
                                    }
                                },
                            },
                            {
                                dataField: "ForgotDate",
                                caption: localizer("Forgot Date"),
                            },
                            {
                                dataField: "ForgotTime",
                                caption: localizer("Forgot Time"),
                            },
                            {
                                dataField: 'Remarks',
                                caption: localizer("Remarks"),
                                visible: false
                            },
                            {
                                dataField: "RecommendByName",
                                caption: localizer("Recommend By"),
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
                            },
                            {
                                dataField: "Id",
                                caption: localizer("Action"),
                                alignment: 'left',
                                width: '30',
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold text-danger"></i>').on("click", function () {
                                            forgetEntryApplication.delete(options.data);
                                        }).appendTo(cellInfo);
                                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" onclick="forgetEntryApplication.delete(this)" class="text-danger mr-2"><i class="nav-icon i-close-window font-weight-bold"></i></a>`);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        $(cellInfo).append(`<i class="fas fa-check text-success"></i>`);
                                    }
                                    //else {
                                    //    $(cellInfo).append(`<i class="fas fa-times font-weight-bold"></i>`);
                                    //}

                                    if (options.data.Attachment !== null) {
                                        $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                            forgetEntryApplication.download(options.data);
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
        })
    },
    edit: function (ctx) {
        let data = common.find(forgetEntryApplication.data, ctx.Id);
        let frm = $(".form-forgetEntryApplication");
        common.populateData(frm, data);
        if (data.Attachment) {
            $(".AttachDocument").attr("data-id", data.Attachment);
            $(".downloadAttachment").show();
        }
        $('#CheckType').trigger('chosen:updated');
        $('#RecommendBy').trigger('chosen:updated');
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/forgetentry/deleteforgetentry/' + ctx.Id, ctx.EmployeeName,
            function () {
                forgetEntryApplication.getPrevious();
            });
    },
    download: function (ctx) {
        var fileName = ctx.Attachment;
        window.open(fileName, '_blank');
    }

};
$(document).ready(function () {
    forgetEntryApplication.init();
});