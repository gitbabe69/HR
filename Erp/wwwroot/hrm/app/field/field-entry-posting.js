var fieldEntryPosting = {
    data: [],
    disableBefore: null,
    disableAfter: null,
    IsOneStepApprovalApplicable: false,
    init: function () {
        $(document).on('click', '[data-nav="field-entry-posting"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                fieldEntryPosting.IsOneStepApprovalApplicable = data.IsOneStepApprovalApplicable;
                fieldEntryPosting.create();
            });
            
        });
    },
    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: (data ? (data.Details === 3 ? data.EmployeeName : localizer("Edit Field Posting")) : localizer("Create Field Posting")),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-fieldEntry">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="PEmployeeId" name="EmployeeId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer('Field Miti')}" id="FieldMiti" name="FieldDate" data-req="true"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="time" class="form-control form-control-sm" data-req="true" data-label="${localizer("Time From")}" id="TimeFrom" name="TimeFrom" data-req="true"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="time" class="form-control form-control-sm" data-req="true" data-label="${localizer("Time To")}" id="TimeTo" name="TimeTo" data-req="true"/>
                                    </div>
                                    <div class="form-group">
                                        <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm" data-val="true" data-label="${localizer("Subject")}" Id="Subject" name="Subject" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommend By")}" id="RecommendBy" name="RecommendBy" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Approved By")}" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Approved Date")}" Id="ApprovedDate" name="ApprovedDate" data-req="true" />
                                    </div>`;
                    if (!data || data.Details !== 3) {
                        html += `
                                    <div class="form-group" >
                                        <div class="row">
                                            <div class="col-md-6">
                                                  <label for="AttachDocument">${localizer("Choose Document")}</label> 
                                                  <input type="file" data-req="true" id="File" name="Attachment">
                                            </div>
                                            <div class="col-md-6">`;
                        if (data && data.Attachment !== null) {
                            html += `
                                                <label for="AttachDocument">${localizer("Attach Document")}</label></br>
                                                <a href="javascript:;" data-id= "${data.Attachment}" onclick="fieldEntryPosting.download(this)" class="text-success mr-2">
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
                    } html += `        
                                </form>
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
                let frm = _confirm.$content.find('.form-fieldEntry');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                employee.getDropdown(function (response) {
                    $("#PEmployeeId", frm).loadList({
                        source: response,
                        employeeDD: true
                    });
                    if (response.length === 1) {
                        $("#PEmployeeId option:eq(1)").attr("selected", "selected");
                    }
                    //Recommender and Approver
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
                                $("#ApprovedBy", frm).loadList({
                                    source: data[0].Approver,
                                    raEmployeeDD: true
                                });
                                if (data[0].Approver && data[0].Approver.length === 1) {
                                    $("#ApprovedBy option:eq(1)").attr("selected", "selected");
                                }
                            });
                            // populate data on edit mode
                            if (data) {
                                data.Attachment = '';
                                common.populateData(frm, data);
                                if (data.Details === 3) {
                                    common.readonlyForm(frm);
                                }
                                $('#PEmployeeId').trigger('chosen:updated');
                                $('#RecommendBy').trigger('chosen:updated');
                                $('#ApprovedBy').trigger('chosen:updated');
                            }
                            hideLoader();
                        }
                    });
                });
            },
            onContentReady: function () {
                fieldPostingList.popup = _confirm.$content;
                let frm = _confirm.$content.find('.form-fieldEntry');
                common.validateForm(frm);

                let dfDB = dashboard.actFyDB.split("-");
                fieldEntryPosting.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                fieldEntryPosting.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FieldMiti").attr('data-disable-before', fieldEntryPosting.disableBefore);
                $("#FieldMiti").attr('data-disable-after', fieldEntryPosting.disableAfter);
                common.initNpDateMask();

                $('#PEmployeeId', frm).focus();
                common.initNpDateMask();
                if (fieldEntryPosting.IsOneStepApprovalApplicable === true) {
                    $("#RecommendBy").closest(".form-group").hide();
                    $("#RecommendBy").val($("#ApprovedBy").val());

                    $("#ApprovedBy").on("change", function () {
                        $("#RecommendBy").val($(this).val());
                    });
                } else {
                    $("#RecommendBy").closest(".form-group").show();
                }


                frm.submitForm({
                    url: rootPath + 'hrm/fieldapplication/postfieldapplication',
                    onSuccess: function (response) {
                        
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            fieldPostingList.layout();
                            fieldPostingList.get(function () {
                                fieldPostingList.print();
                            });
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { FAId: response },
                                onSuccess: function () {

                                }
                            });
                        });
                    }
                });
            }
        });
    },
    download: function (ctx) {
        var file = $(ctx).attr('data-id');
        let filePath = getFilePath(file);
        $(ctx).attr({ target: '_blank', href: filePath });
    }
};
$(document).ready(function () {
    fieldEntryPosting.init();
});