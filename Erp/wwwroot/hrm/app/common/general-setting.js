var generalSetting = {
    init: function () {
        $(document).on('click', '[data-nav="generalSetting"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="generalSetting"]');
            common.setTitle(localizer("General Settings"));
            //common.updateUrl("generalSetting");
            generalSetting.load();

        });
    },
    load: function () {
        generalSetting.get(function (data) {
            generalSetting.layout(data.Permission[0].FVApp, data.Permission[0].PISApp, data.Permission[0].DLApp);
            generalSetting.create(data);
        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setting/getgeneralsetting',
            success: function (response) {
                const raw = response.data?.Response;
                const parsedData = JSON.parse(raw);
                parsedData.AppPath = response.apppath;
              
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        //onSuccess(response);
                        onSuccess(parsedData);
                    }
                });
            }
        });
    },
    layout: function (fvApp, pisApp, dlApp) {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-generalSetting">
                            <input type="hidden" id="Id" name="Id" />
                            <div class="form-row">
                                <div class="row col-md-12">
                                    <div class="row col-md-9">
                                        <div class="separator col-md-12">${localizer("Report Settings")}</div>
                                        <div class="col-md-3 mb-3">
                                            <label class="checkbox checkbox-success mt-4">
                                                <input type="checkbox" id="IsHolidayIncluded" name="IsHolidayIncluded" value="true" />
                                                <span>${localizer("Holiday work as overtime")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                        <div class="col-md-3 mb-3">
                                            <label  class="checkbox checkbox-success mt-4">
                                                <input type="checkbox" id="IsWeekdayOffIncluded" name="IsWeekdayOffIncluded" value="true" />
                                                <span>${localizer("WeekDay work as overtime")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>`;
        if (fvApp) {
            html += `
        
                        <div class="col-md-3 mb-3">
                            <label class="checkbox checkbox-success mt-4">
                                <input type="checkbox" id="IsFieldVisitTimeIncluded" name="IsFieldVisitTimeIncluded" value="true" />
                                <span >${localizer("Field Visit work as overtime")}</span><span class="checkmark"></span>
                            </label>
                        </div>
                        <div class="col-md-3 mb-3"></div>`;
        }
        if (pisApp) {
            html += `
                        <div class="col-md-3 mb-3 ${fvApp === false ? 'mt-4' : ''} ">
                            <input class="form-control form-control-sm " data-label="${localizer("Retirement person age")}" id="RetirePersonAge" name="RetirePersonAge" type="number" data-req="true">
                        </div>
                        <div class="col-md-3 mb-3 ${fvApp === false ? 'mt-4' : ''}">
                            <input class="form-control form-control-sm " data-label="${localizer("Retirement Service age")}" id="RetireServiceAge" name="RetireServiceAge" type="number" data-req="true">
                        </div>
                    `;
        }
        if (dlApp) {
            html += `
                    <div class="col-md-3 mb-3 ${fvApp === false && pisApp === false ? 'mt-4' : ''}">
                        <input class="form-control form-control-sm " data-label="${localizer("Application request day limit")}" id="AppReqtDayLimit" name="AppReqtDayLimit" type="number" data-req="true">
                    </div>
                `;
        }
        html += `
                                        <div class="separator col-md-12">${localizer("Office Settings")}</div>
                                        <div class="col-md-3 mb-3">
                                            <input type="text" data-label="${localizer("Title")}" data-req="true" class="form-control form-control-sm" id="Title" />
                                        </div>
                                        <div class="col-md-3 mb-3">
                                            <input type="text" data-label="${localizer("Subtitle1")}" class="form-control form-control-sm" id="SubTitle1" />
                                        </div>
                                        <div class="col-md-3 mb-3">
                                            <input type="text" data-label="${localizer("Subtitle2")}" class="form-control form-control-sm" id="SubTitle2" />
                                        </div>
                                        <div class="col-md-3 mb-3">
                                            <input type="text" data-label="${localizer("Subtitle3")}" class="form-control form-control-sm" id="SubTitle3" />
                                        </div>
                                        <div class="col-md-3 mb-3">
                                             <input class="form-control form-control-sm " data-label="${localizer("Max OT Hours In Normal Day")}" id="MaxOTHoursInNormalday" name="MaxOTHoursInNormalday" type="number" step="0.01" min="0" data-req="true">
                                        </div>
                                        <div class="col-md-3 mb-3">
                                             <input class="form-control form-control-sm " data-label="${localizer("Max OT Hours In Holiday")}" id="MaxOTHoursInHoliday" name="MaxOTHoursInHoliday" type="number" step="0.01" min="0" data-req="true">
                                        </div>
                                        <div class="col-md-3 mb-3">
                                             <input class="form-control form-control-sm " data-label="${localizer("Min Extra Hour For OT")}" id="MinExtraHourForOT" name="MinExtraHourForOT" type="number" step="0.01" min="0" data-req="true">
                                        </div>
                                    </div>
                                    <div class="row col-md-3">
                                        <div class="card-title with-border">${localizer("Company Logo")}</div>
                                        <div class="card card-profile-1" style="width: 85%;">
                                            <div class="card-body text-center p-2">
                                                <div class="avatar box-shadow-2" style="width:130px;height:130px;">
                                                    <img data-avatar src="" alt="" style="height:100%;width:100%;"><input type="hidden" id="CompanyLogo" value="" name="CompanyLogo" />
                                                </div>
                                                <p class="text-left m-1 p-1"><input onchange="profile.showImage(this)" type="file" id="avatar-file" name="Image" style="font-size:10px;" /></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row col-md-12 d-none">
                                    <div class="separator col-md-12">${localizer("Database Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <input type="text" data-label="${localizer("Server backup location")}" class="form-control form-control-sm" id="BackupLocation" />
                                    </div>
                                    <div class="col-md-3 mb-3"></div>
                                    <div class="col-md-3 mb-3"></div>
                                    <div class="col-md-3 mb-3"></div>
                                </div>
                                <div class="form-group form-footer">
                                    <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${localizer("Update")}</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    create: function (data) {
        let frm = $('.form-generalSetting')
        let generalsetting = data.GeneralData[0];
        let appPath = data.AppPath;
        let comlog = generalsetting.CompanyLogo;
        let logofile = getFinalfilePath(comlog);
        common.validateForm(frm);
        common.populateData(frm, generalsetting);
        common.populateImage($('[data-avatar]'), logofile);
        frm.submitForm({
            url: rootPath + 'hrm/setting/postgeneralsetting',
            onSuccess: function () {
                generalSetting.load();
            }
        });
    }

}
$(document).ready(function () {
    generalSetting.init();
});

