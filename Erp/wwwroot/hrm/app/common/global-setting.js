var globalSetting = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="globalSetting"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="globalSetting"]');
            common.setTitle(localizer("Global Settings"));
            //common.updateUrl("globalSetting");
            globalSetting.load();
        });
    },
    load: function () {
        globalSetting.get(function (data) {
            globalSetting.layout();
            globalSetting.create(data);
        });
    },
    get: function (onSuccess) {
        if (globalSetting.data.length > 0 && common.isFunction(onSuccess)) {
            console.log("globalSetting data is cached: Using the stored globalSetting")
            onSuccess(globalSetting.data)
            return;
        }
        $.ajax({
            url: rootPath + 'hrm/setting/getglobalsetting',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    console.log("No globalSetting data is cached: Requesting new batch of globalSetting")
                    globalSetting.data = response[0]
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
                        <form class="form-globalSetting">
                            <div class="form-row">
                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("User Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsMultiOfficeForOfficeAdminApplicable" name="IsMultiOfficeForOfficeAdminApplicable" value="True"/>
                                            <span>${localizer("Multiple office permission to office admin applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>
                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Office Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsMultiOfficePunchApplicable" name="IsMultiOfficePunchApplicable" value="True"/>
                                            <span>${localizer("Multi office punching for employee")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsDutyRosterOfficeApplicable" name="IsDutyRosterOfficeApplicable" value="True"/>
                                            <span>${localizer("Duty Roster office for employee")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>
                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Department Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsHeadDepartmentApplicable" name="IsHeadDepartmentApplicable" value="True"/>
                                            <span>${localizer("Head department applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>

                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Leave Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsLeaveAsPerServiceType" name="IsLeaveAsPerServiceType" value="True"/>
                                            <span>${localizer("Employee leave according to service type")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="LeaveCalculationAsPerAttendance" name="LeaveCalculationAsPerAttendance" value="True"/>
                                            <span>${localizer("Employee leave calculation according to attendance")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsLeaveAsPerHolidayAttendance" name="IsLeaveAsPerHolidayAttendance" value="True"/>
                                            <span>${localizer("Employee leave calculation according to holiday attendance")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="SMSLeaveNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSMSLeaveNotificationApplicable" name="IsSMSLeaveNotificationApplicable" value="True"/>
                                            <span>${localizer("SMS Leave Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="EmailLeaveNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsEmailLeaveNotificationApplicable" name="IsEmailLeaveNotificationApplicable" value="True"/>
                                            <span>${localizer("Email Leave Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>                                    
                                </div>

                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Visit Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsVisitApplicationAsPunchApplicable" name="IsVisitApplicationAsPunchApplicable" value="True"/>
                                            <span>${localizer("Employee visit calculated as attendance")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                     <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsVisitApplicationPreviousYear" name="IsVisitApplicationPreviousYear" value="True"/>
                                            <span>${localizer("Employee visit previous Year applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="SMSVisitNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSMSVisitNotificationApplicable" name="IsSMSVisitNotificationApplicable" value="True"/>
                                            <span>${localizer("SMS Visit Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="EmailVisitNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsEmailVisitNotificationApplicable" name="IsEmailVisitNotificationApplicable" value="True"/>
                                            <span>${localizer("Email Visit Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>                                    
                                </div>

                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("FieldVisit Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsFieldVisitApplicationApplicable" name="IsFieldVisitApplicationApplicable" value="True"/>
                                            <span>${localizer("Field visit application applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="SMSFieldVisitNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSMSFieldVisitNotificationApplicable" name="IsSMSFieldVisitNotificationApplicable" value="True"/>
                                            <span>${localizer("SMS Field Visit Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="EmailFieldVisitNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsEmailFieldVisitNotificationApplicable" name="IsEmailFieldVisitNotificationApplicable" value="True"/>
                                            <span>${localizer("Email Field Visit Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>

                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Forget Entry Settings")}</div>                                    
                                    <div class="col-md-3 mb-3" id="SMSForgetEntryNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSMSForgetEntryNotificationApplicable" name="IsSMSForgetEntryNotificationApplicable" value="True"/>
                                            <span>${localizer("SMS Forget Entry Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3" id="EmailForgetEntryNotificationApplicable">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsEmailForgetEntryNotificationApplicable" name="IsEmailForgetEntryNotificationApplicable" value="True"/>
                                            <span>${localizer("Email Forget Entry Notification Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>

                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("Report Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsDarbandiApplicable" name="IsDarbandiApplicable" value="True"/>
                                            <span>${localizer("Darbandi applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsPISReportApplicable" name="IsPISReportApplicable" value="True"/>
                                            <span>${localizer("PIS report applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsRptWorkingHourSummaryApplicable" name="IsRptWorkingHourSummaryApplicable" value="True"/>
                                            <span>${localizer("Attendance working hour summary applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                </div>
                                <div class="row col-md-12">
                                    <div class="separator col-md-12">${localizer("General Settings")}</div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsOneStepApprovalApplicable" name="IsOneStepApprovalApplicable" value="True"/>
                                            <span>${localizer("One step approval applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsOfficeWiseRecommendApprovedApplicable" name="IsOfficeWiseRecommendApprovedApplicable" value="True"/>
                                            <span>${localizer("Office wise recommend and approval list")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsEmailNotificationApplicable" name="IsEmailNotificationApplicable" value="True"/>
                                            <span>${localizer("Email notification applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSMSNotificationApplicable" name="IsSMSNotificationApplicable" value="True"/>
                                            <span>${localizer("SMS notification applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsLeaveAndVisitPrintApplicable" name="IsLeaveAndVisitPrintApplicable" value="True"/>
                                            <span>${localizer("Leave and visit print applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsRamanaApplicable" name="IsRamanaApplicable" value="True"/>
                                            <span>${localizer("Ramana Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsPunchAsPerShiftTime" name="IsPunchAsPerShiftTime" value="True"/>
                                            <span>${localizer("Punching according to shifttime")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsApplicationRequestManualMiti" name="IsApplicationRequestManualMiti" value="True"/>
                                            <span>${localizer("Application request manual miti applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsApplicationReqtDayLimitApplicable" name="IsApplicationReqtDayLimitApplicable" value="True"/>
                                            <span>${localizer("Application request day limit applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsApplicationReqtFileCompulsory" name="IsApplicationReqtFileCompulsory" value="True"/>
                                            <span>${localizer("Application request file upload compulsory")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsApplicationFileCompulsory" name="IsApplicationFileCompulsory" value="True"/>
                                            <span>${localizer("Application file upload compulsory")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsCAOApplicable" name="IsCAOApplicable" value="True"/>
                                            <span>${localizer("Is CAO Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsMotivationPracticeApplicable" name="IsMotivationPracticeApplicable" value="True"/>
                                            <span>${localizer("Is Motivation Practice Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>

                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsOvertimeApplicable" name="IsOvertimeApplicable" value="True"/>
                                            <span>${localizer("Is Overtime Applicable")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="IsSummerWinterLeaveApplicable" name="IsSummerWinterLeaveApplied" value="True"/>
                                            <span>${localizer("Is Summer Winter Leave Applied?")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <label class="checkbox checkbox-success mt-4">
                                            <input type="checkbox" id="PrintDateInVisitApplicationReportApplied" name="PrintDateInVisitApplicationReport" value="True"/>
                                            <span>${localizer("Is Print Date In Visit Form Applied?")}</span><span class="checkmark"></span>
                                        </label>
                                    </div>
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
        $(document).ready(function () {
            if ($("#IsEmailNotificationApplicable").is(":checked")) {
                $("#EmailLeaveNotificationApplicable").show();
                $("#EmailVisitNotificationApplicable").show();
                $("#EmailFieldVisitNotificationApplicable").show();
                $("#EmailForgetEntryNotificationApplicable").show();
            }
            else {
                $("#EmailLeaveNotificationApplicable").hide();
                $("#EmailVisitNotificationApplicable").hide();
                $("#EmailFieldVisitNotificationApplicable").hide();
                $("#EmailForgetEntryNotificationApplicable").hide();
            }
            if ($("#IsSMSNotificationApplicable").is(":checked")) {
                $("#SMSLeaveNotificationApplicable").show();
                $("#SMSVisitNotificationApplicable").show();
                $("#SMSFieldVisitNotificationApplicable").show();
                $("#SMSForgetEntryNotificationApplicable").show();
            }
            else {
                $("#SMSLeaveNotificationApplicable").hide();
                $("#SMSVisitNotificationApplicable").hide();
                $("#SMSFieldVisitNotificationApplicable").hide();
                $("#SMSForgetEntryNotificationApplicable").hide();
            }
        });

        $("#IsEmailNotificationApplicable").change(function () {
            if ($(this).is(":checked")) {
                $("#EmailLeaveNotificationApplicable").show();
                $("#EmailVisitNotificationApplicable").show();
                $("#EmailFieldVisitNotificationApplicable").show();
                $("#EmailForgetEntryNotificationApplicable").show();

                $("#IsEmailLeaveNotificationApplicable").prop('checked', true);
                $("#IsEmailVisitNotificationApplicable").prop('checked', true);
                $("#IsEmailFieldVisitNotificationApplicable").prop('checked', true);
                $("#IsEmailForgetEntryNotificationApplicable").prop('checked', true);
            }
            else {
                $("#EmailLeaveNotificationApplicable").hide();
                $("#EmailVisitNotificationApplicable").hide();
                $("#EmailFieldVisitNotificationApplicable").hide();
                $("#EmailForgetEntryNotificationApplicable").hide();

                $("#IsEmailLeaveNotificationApplicable").prop('checked', false);
                $("#IsEmailVisitNotificationApplicable").prop('checked', false);
                $("#IsEmailFieldVisitNotificationApplicable").prop('checked', false);
                $("#IsEmailForgetEntryNotificationApplicable").prop('checked', false);
            }
        })

        $("#IsSMSNotificationApplicable").change(function () {
            if ($(this).is(":checked")) {
                $("#SMSLeaveNotificationApplicable").show();
                $("#SMSVisitNotificationApplicable").show();
                $("#SMSFieldVisitNotificationApplicable").show();
                $("#SMSForgetEntryNotificationApplicable").show();

                $("#IsSMSLeaveNotificationApplicable").prop('checked', true);
                $("#IsSMSVisitNotificationApplicable").prop('checked', true);
                $("#IsSMSFieldVisitNotificationApplicable").prop('checked', true);
                $("#IsSMSForgetEntryNotificationApplicable").prop('checked', true);
            }
            else {
                $("#SMSLeaveNotificationApplicable").hide();
                $("#SMSVisitNotificationApplicable").hide();
                $("#SMSFieldVisitNotificationApplicable").hide();
                $("#SMSForgetEntryNotificationApplicable").hide();

                $("#IsSMSLeaveNotificationApplicable").prop('checked', false);
                $("#IsSMSVisitNotificationApplicable").prop('checked', false);
                $("#IsSMSFieldVisitNotificationApplicable").prop('checked', false);
                $("#IsSMSForgetEntryNotificationApplicable").prop('checked', false);
            }
        });
    },
    create: function (data) {
        let frm = $('.form-globalSetting')
        common.validateForm(frm);
        common.populateData(frm, data);

        frm.submitForm({
            url: rootPath + 'hrm/setting/postglobalsetting',
            onSuccess: function () {
                globalSetting.load();
            }
        });
    }
};
$(document).ready(function () {
    globalSetting.init();
});