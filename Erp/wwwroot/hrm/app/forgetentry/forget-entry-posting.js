var forgetEntryPosting = {
    data: [],
    disableBefore: null,
    disableAfter: null,
    init: function () {
        $(document).on('click', '[data-nav="forgetentry-posting"]', function (e) {
            e.preventDefault();
            //common.activateNav('[data-nav="forgetentry-posting"]');
            common.setTitle(localizer("Forget Entry"));
            forgetEntryPosting.create();
            
        });
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: (data ? (data.Details === 3 ? data.EmployeeName : localizer("Edit Forget Entry")) : localizer("Create Forget Entry")),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-forgetEntry">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="PEmployeeId" name="EmployeeId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Check Type")}" id="CheckType" name="CheckType" data-req="true">
                                            <option value="">${localizer("-- Select --")}</option>
                                            <option value="1">${localizer("Check In")}</option>
                                            <option value="2">${localizer("Check Out")}</option>
                                            <option value="3">${localizer("Break In")}</option>
                                            <option value="4">${localizer("Break Out")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Forgot Date")}" id="ForgotDate" name="ForgotDate" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <input type="time" class="form-control" data-label="${localizer("Forgot Time")}" id="ForgotTime" name="ForgotTime"  data-val="true" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommend By")}" id="RecommendBy" name="RecommendBy" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Approved By")}" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                         <input type="text" class="form-control form-control-sm" data-val="true" data-label="${localizer("Subject")}" Id="Subject" name="Subject" />                                   
                                    </div>
                                    <div class="form-group">
                                        <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks"></textarea>
                                    </div>
                                    <div class="form-group">
                                      <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Approved Date")}" Id="ApprovedDate" name="ApprovedDate" data-req="true" />
                                    </div>`;
                    if (!data || data.Details !== 3) {
                        html += `
                                    <div class="form-group" >
                                        <div class="row">
                                            <div class="col-md-6">
                                                  <label>${localizer("Choose Document")}</label> 
                                                  <input type="file" data-req="true" id="File" name="Attachment">
                                            </div>
                                            <div class="col-md-6">`;
                        if (data && data.Attachment !== null) {
                            html += `
                                                <label>${localizer("Attach Document")}</label></br>
                                                <a href="javascript:;" data-id= "${data.Attachment}" onclick="forgetEntryPosting.download(this)" class="text-success mr-2">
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
                    html += `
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
                let frm = _confirm.$content.find('.form-forgetEntry');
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
                                $('#CheckType').trigger('chosen:updated');
                                $('#RecommendBy').trigger('chosen:updated');
                                $('#ApprovedBy').trigger('chosen:updated');
                            }
                            hideLoader();
                        }
                    });
                });
            },
            onContentReady: function () {
                forgetEntryList.popup = _confirm.$content;
                let frm = _confirm.$content.find('.form-forgetEntry');
                common.validateForm(frm);

                $('#PEmployeeId', frm).focus();

                let dfDB = dashboard.actFyDB.split("-");
                forgetEntryPosting.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let date = new Date();
                let currentdate = date.setDate(date.getDate());
                let currentMiti = dateMiti.getMiti(currentdate);
                let daMiti = currentMiti < dashboard.actFyDA ? currentMiti : dashboard.actFyDA;
                let dfDA = daMiti.split("-");
                forgetEntryPosting.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#ForgotDate").attr('data-disable-before', forgetEntryPosting.disableBefore);
                $("#ForgotDate").attr('data-disable-after', forgetEntryPosting.disableAfter);
                common.initNpDateMask();

                frm.submitForm({
                    url: rootPath + 'hrm/forgetentryapplication/postforgetentryapplication',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            forgetEntryList.layout();
                            forgetEntryList.get(function () {
                                forgetEntryList.print();
                            });
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { FEId: response[0].Id },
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
    forgetEntryPosting.init();
});