var smsSetting = {
    init: function () {
        $(document).on('click', '[data-nav="smsSetting"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="smsSetting"]');
            common.setTitle(localizer("SMS Settings"));
            smsSetting.load();
            
        });
    },
    load: function () {
        smsSetting.get(function (data) {
            smsSetting.layout();
            smsSetting.create(data);
        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getsmssetting',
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
                        <form class="form-smsSetting">
                            <input type="hidden" id="Id" name="Id" />
                            <div class="form-row">
                                <div class="row col-md-12">
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("URL")}" class="form-control form-control-sm" id="URL" name="URL" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("From for SMS")}" class="form-control form-control-sm" id="From" name="From" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("Token")}" class="form-control form-control-sm" id="Token" name="Token" />
                                    </div>
                                </div>
                                <div class="row col-md-12">
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("UserName")}" class="form-control form-control-sm" id="UserName" name="UserName" />
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <input type="password" data-label="${localizer("Password")}" class="form-control form-control-sm" id="Password" name="Password" />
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
        let frm = $('.form-smsSetting')
        common.validateForm(frm);
        common.populateData(frm, data);

        frm.submitForm({
            url: rootPath + 'hrm/setup/postsmssetting',
            onSuccess: function () {
                smsSetting.load();
            }
        });
    }

}
$(document).ready(function () {
    smsSetting.init();
});

