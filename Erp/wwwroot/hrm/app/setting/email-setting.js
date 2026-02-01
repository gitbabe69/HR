var emailSetting = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="email-setting"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="email-setting"]');
            common.setTitle(localizer("Email Setting"));
            emailSetting.load();
            
        });
    },
    load: function () {
        emailSetting.get(function (data) {
            emailSetting.layout();
            emailSetting.create(data);
        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getemailsetting',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response[0]);
                    }
                });

            }
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-emailSetting">
                            <input type="hidden" id="Id" name="Id" />
                            <div class="form-row">
                                <div class="row col-md-12">
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("SMTP")}" data-req="true" class="form-control" id="SMTP" name="SMTP" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="number" data-label="${localizer("SMTP Port")}" data-req="true" class="form-control" id="SMTPPort" name="SMTPPort" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("SMTP Sender")}" data-req="true" class="form-control" id="SMTPSender" name="SMTPSender" />
                                    </div>
                                </div>
                                <div class="row col-md-12">
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("SMTP Password")}" data-req="true" class="form-control" id="SMTPPassword" name="SMTPPassword" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("SMTP Sender Display Name")}" data-req="true" class="form-control" id="SMTPSenderDisplayName" name="SMTPSenderDisplayName" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                    </div>
                                </div>
                                <div class="form-group form-footer">
                                    <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${("Update")}</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    create: function (data) {
        let frm = $('.form-emailSetting')
        common.validateForm(frm);
        common.populateData(frm, data);

        frm.submitForm({
            url: rootPath + 'hrm/setup/postemailSetting',
            onSuccess: function () {
                emailSetting.load();
            }
        });
    }
}

$(document).ready(function () {
    emailSetting.init();
});