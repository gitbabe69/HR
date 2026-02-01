var fieldApplication = {
    data: [],
    popup: null,
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    isDayLimit: false,
    limitDaysNo: 0,
    init: function () {
        $(document).on('click', '[data-nav="field-application"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                fieldApplication.isDayLimit = data.IsApplicationReqtDayLimitApplicable;
                fieldApplication.compAttachDocument = data.IsApplicationReqtFileCompulsory;
                if (data.IsApplicationReqtDayLimitApplicable) {
                    generalSetting.get(function (data) {
                        fieldApplication.limitDaysNo = data.GeneralData[0].AppReqtDayLimit
                        fieldApplication.create();
                    });
                }
                else {
                    fieldApplication.create();
                }
            });
            //fieldApplication.create();
            
        });
    },
    create: function () {
        let _content = $.confirm({
            closeIcon: true,
            type: 'purple',
            columnClass: 'col-md-12',
            title: localizer("Field Application"),
            content: function () {
                let html = ``;
                {
                    html += `<div class="row col-md-12">
                                <div class="col-md-5">
                                    <form class='form-field-application'>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <input type="hidden" id="Id" name="Id" data-val="true" />
                                                    <input type="text" class="form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer('Field Miti')}" id="FieldMiti" name="FieldDate" />
                                                </div>
                                                <div class="col-md-6">
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <input type="time" class="form-control form-control-sm" data-req="true" data-label="${localizer("Time From")}" id="TimeFrom" name="TimeFrom" />
                                                </div>
                                                <div class="col-md-6">
                                                    <input type="time" class="form-control form-control-sm" data-req="true" data-label="${localizer("Time To")}" id="TimeTo" name="TimeTo" />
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
                                                    <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <label id="AttachDocument" for="AttachDoccument">${localizer("Attach Document")}</label><br>
                                                    <input type="file" data-req="true" id="Attachment" name="Attachment" />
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
                                            <h4 class="card-title">${localizer("Previous Field Visits")}</h4>
                                        </div>
                                        <div class="card-body">
                                            <div id="prevField"></div>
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
                //showLoader();
                let frm = _content.$content.find('.form-field-application');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                if (fieldApplication.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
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
            },
            onContentReady: function () {
                fieldApplication.popup = _content.$content;
                fieldApplication.getPrevious();

                let frm = _content.$content.find('.form-field-application');
                common.validateForm(frm);

                let dfDB = dashboard.actFyDB.split("-");
                fieldApplication.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                fieldApplication.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FieldMiti").attr('data-disable-before', fieldApplication.disableBefore);
                $("#FieldMiti").attr('data-disable-after', fieldApplication.disableAfter);

                if (fieldApplication.isDayLimit === true && fieldApplication.limitDaysNo > 0) {
                    let td = new Date();
                    td.setDate(td.getDate() - fieldApplication.limitDaysNo);

                    let todayMiti = dateMiti.getMiti(td);
                    let tmDb = todayMiti.split("-");
                    fieldApplication.disableBefore = tmDb[0].trim() + '-' + tmDb[1].trim() + '-' + tmDb[2].trim();
                    $("#FieldMiti").attr('data-disable-before', fieldApplication.disableBefore);
                }

                common.initNpDateMask();


                $(".downloadAttachment").hide();

                frm.submitForm({
                    url: rootPath + 'hrm/fieldapplication/postfieldapplication',
                    onSuccess: function (response) {
                        common.parseResponse(response, function (response) {
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { FAId: response },
                                type: 'post',
                                onSuccess: function () {

                                }
                            });
                        });
                        fieldApplication.getPrevious();
                        _content.close();
                    }
                });
            }
        });
    },
    getPrevious: function () {
        $.ajax({
            url: rootPath + 'hrm/fieldapplication/getemployeefieldapplication',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    fieldApplication.data = response;
                    fieldApplication.data.forEach(function (val) {
                        val.FieldDate = dateMiti.getMiti(val.FieldDate);
                    });

                    fieldApplication.popup.find('#prevField').dxDataGrid({
                        dataSource: fieldApplication.data,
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
                                dataField: "FieldDate",
                                caption: localizer("Field Miti"),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append(options.data.FieldDate).on("click", function () {
                                            fieldApplication.edit(options.data);
                                        }).appendTo(cellInfo);
                                    }
                                    else {
                                        $(cellInfo).append(`${options.data.FieldDate}`);
                                    }

                                },
                            },
                            {
                                dataField: "TimeFrom",
                                caption: localizer("Time From"),
                                dataType: "datetime",
                                format: "shortTime",
                                editorOptions: {
                                    displayFormat: "shortTime",
                                    type: "time"
                                },
                            },
                            {
                                dataField: "TimeTo",
                                caption: localizer("Time To"),
                                dataType: "datetime",
                                format: "shortTime",
                                editorOptions: {
                                    displayFormat: "shortTime",
                                    type: "time"
                                },
                            },
                            {
                                dataField: 'Remarks',
                                caption: localizer("Remarks"),
                                visible: false
                            },
                            {
                                dataField: "RecommendName",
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
                                            fieldApplication.delete(options.data);
                                        }).appendTo(cellInfo);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        $(cellInfo).append(`<i class="fas fa-check text-success"></i>`);
                                    }
                                    //else {
                                    //    $(cellInfo).append(`<i class="fas fa-times font-weight-bold"></i>`);
                                    //}

                                    if (options.data.Attachment !== null) {
                                        $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                            fieldApplication.download(options.data);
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
        let data = common.find(fieldApplication.data, ctx.Id);
        let frm = $(".form-field-application");
        //data.Attachment = '';
        common.populateData(frm, data);
        if (data.Attachment) {
            $(".AttachDocument").attr("data-id", data.Attachment);
            $(".downloadAttachment").show();
        }
        $('#RecommendBy').trigger('chosen:updated');
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/fieldapplication/deletefieldapplication/' + ctx.Id, ctx.RecommendeName,
            function () {
                fieldApplication.getPrevious();
            });
    },

    download: function (ctx) {
        var fileName = ctx.Attachment;
        window.open(fileName, '_blank');
    }
};
$(document).ready(function () {
    fieldApplication.init();
});