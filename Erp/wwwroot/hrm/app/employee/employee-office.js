var employeeOffice = {
    data: [],
    disableBefore: null,
    init: function () {
        $(document).on('click', '[data-tab = "employeeOffice"]', function (e) {
            showLoader();
            e.preventDefault();
            employeeOffice.get(function () {
                employeeOffice.create();
                employeeOffice.officeFormLayout();
                hideLoader();
            });

        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeeoffice',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    response.EmployeeOffice.forEach(function (val) {
                        val.ServiceDate = dateMiti.getMiti(val.ServiceDate)
                        val.DecisionDate = dateMiti.getMiti(val.DecisionDate)
                    });
                    employeeOffice.data = response.EmployeeOffice[0];
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    officeFormLayout: function () {
        let date = new Date();
        let currentdate = date.setDate(date.getDate());
        let currentMiti = dateMiti.getMiti(currentdate).split('-');
        let disableAfter = currentMiti[0].trim() + '-' + currentMiti[1].trim() + '-' + currentMiti[2].trim();

        let html =
            `<form class="form-office">
                <input data-val="true" id="O_Id" name="Id" type="hidden">
                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                    <div class="form-row">
                        <div class="row col-md-9">
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="O_DecisionDate" name="DecisionDate" type="text" data-disable-after="${disableAfter}" >
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="O_ServiceDate" name="ServiceDate" type="text" data-req="true" data-disable-after="${disableAfter}">
                                </div>`;
        if (employeeBasicInfo.trfValue != 2) {
            html += `
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="O_OfficeId" name="OfficeId" data-req="true"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="O_DepartmentId" name="DepartmentId" data-req="true"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="O_ServiceTypeId" name="ServiceTypeId" data-req="true"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="O_LevelId" name="LevelId" data-req="true"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="O_DesignationId" name="DesignationId" data-req="true">
                                        <option value="">${localizer("-- Select level first --")}</option>  
                                    </select>
                                </div>
            `;
            if (employeeBasicInfo.dbApp) {
                html += `
                                <div class="col-md-3 mb-3"></div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service")}" id="O_DarbandiServiceId" name="DarbandiServiceId"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Group")}" id="O_DarbandiGroupId" name="DarbandiGroupId">
                                        <option value="">-- ${localizer("Select level first")} --</option>  
                                    </select>
                                </div>
                `;
            }
        }
        else {
            html += `
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Office Name")}" id="O_OfficeName" name="OfficeName" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Department Name")}" id="O_DepartmentName" name="DepartmentName" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Service Type Name")}" id="O_ServiceTypeName" name="ServiceTypeName" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Level Name")}" id="O_LevelName" name="LevelName" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Designation Name")}" id="O_DesignationName" name="DesignationName" type="text">
                                </div>
            `;
            if (employeeBasicInfo.dbApp) {
                html += `
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Service Name")}" id="O_DarbandiServiceName" name="DarbandiServiceName" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Group Name")}" id="O_DarbandiGroupName" name="DarbandiGroupName" type="text">
                                </div>
                `;
            }
        }

        html += `
                             <!--   <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Roll No")}" id="RollNo" name="RollNo" type="text">
                                </div> --> 
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="O_Remarks" name="Remarks" type="text">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("EmployeeType")}" id="EmployeeTypeId" name="EmployeeTypeId">
                                        <option value="">-- ${localizer("Select level first")} --</option>  
                                    </select>
                                </div>`;

        if (employeeBasicInfo.mtvApp) {
            html += `
                                <div class="col-md-3 mb-3">
                                    <label>${localizer("Motivation Allowance Enabled")}<br/>
                                    <input type="checkbox" id="MotivationAllowanceEnabled" name="MotivationAllowanceEnabled" value="true">
                                    </label>
                                </div>
            `;
        }

        if (employeeBasicInfo.otApp) {
            html += `
                                <div class="col-md-3 mb-3">
                                    <label>${localizer("OT Enabled")}<br/>
                                    <input type="checkbox" id="OTEnabled" name="OTEnabled" value="true">
                                    </label>
                                </div>
            `;
        }

        html += ` <div class="col-md-3 mb-3">
                <label>${localizer("One Time Attendance")}<br /> <input type="checkbox" id="OneTimeAttendance" name="OneTimeAttendance" value="true"> </label>
            </div>`;
        if (globalSetting.data.IsSummerWinterLeaveApplied) {
            html += `<div class="col-md-3 mb-3">
                                <label>
                                    ${localizer("Apply Summer Winter Vacation")} <br />
                                    <input type="checkbox" id="IsSummerWinterLeave" name="IsSummerWinterLeaveApplied" value="true"/>
                                </label>
                            </div>`;
        }
        html += `
                <div class="col-md-6 mb-3">
                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office Shift")}" id="Shift" name="Shift" multiple="multiple"></select>
                </div>`;

        html += `
                        </div>
                        <div class="col-md-3 mb-3">
                        </div>
                        
        `;
        if (employeeBasicInfo.stsValue != 2) {
            html += `
                        <div class="form-group form-footer">
                            <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${localizer("Submit")}</button>
                            <a href="javascript:;" data-nav="employee" class="btn btn-sm btn-secondary pull-right btn-rounded ml-2">${localizer("Back To List")}</a>
                        </div>
            `;
        }
        html += `
                    </div>
              </form>
        `;
        return html;
    },
    create: function () {
        showLoader();
        let data = employeeOffice.data;
        common.validateForm('.form-office');

        $(".chosen-select").chosen({ width: "100%" });



        employeeType.get(function (response) {
            $('#EmployeeTypeId').loadList({
                source: response,
                selectedValue: data ? data.EmployeeTypeId : null
            });
        });

        //designation.get();
        office.get(function (response) {
            $('#O_OfficeId').loadList({
                source: response.OfficeDetail,
                selectedValue: data ? data.OfficeId : null
            });
        });

        department.get(function (response) {
            $('#O_DepartmentId').loadTreeList({
                source: response,
                selectedValue: data ? data.DepartmentId : null
            });
        });

        $('#O_LevelId').on('change', function () {
            var levelId = $('#O_LevelId').val();
            designation.get(function (dgdata) {
                $('#O_DesignationId').loadList({
                    source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                    selectedValue: data ? data.DesignationId : null
                });
            })

        });

        level.get(function (response) {
            $('#O_LevelId').loadList({
                source: response,
                selectedValue: data ? data.LevelId : null
            });
            $('#O_LevelId').trigger('change');
        });

        $('#O_DarbandiServiceId').on('change', function () {
            var DarbandiServiceId = $('#O_DarbandiServiceId').val();
            darbandigroup.get(function (dsdata) {
                $('#O_DarbandiGroupId').loadList({
                    source: (dsdata || []).filter(x => x.DarbandiServiceId === parseInt(DarbandiServiceId)),
                    selectedValue: data ? data.DarbandiGroupId : null
                });
            });
        });
        darbandiservice.get(function (response) {
            $('#O_DarbandiServiceId').loadList({
                source: response,
                selectedValue: data ? data.DarbandiServiceId : null
            });
            $('#O_DarbandiServiceId').trigger('change');
        });

        serviceType.get(function (response) {
            $('#O_ServiceTypeId').loadList({
                source: response[0].ServiceTypeDetail,
                selectedValue: data ? data.ServiceTypeId : null
            });
        });

        shift.get(function (response) {
            $('#Shift').loadList({
                source: response,
                optionalLabel: false,
                afterLoad: function () {
                    response.splice(0, 1);
                    $('#Shift').val(JSON.parse(employeeOffice.data.shift));
                    $('#Shift').trigger('chosen:updated');
                }
            });
        });

        common.populateData($('.form-office'), data);
        $('#O_OfficeId').trigger('chosen:updated');
        $('#O_DepartmentId').trigger('chosen:updated');
        $('#O_ServiceTypeId').trigger('chosen:updated');
        $('#O_LevelId').trigger('chosen:updated');
        $('#O_DesignationId').trigger('chosen:updated');
        $('#O_ServiceTypeId').trigger('chosen:updated');
        $('#O_DarbandiServiceId').trigger('chosen:updated');
        $('#O_DarbandiGroupId').trigger('chosen:updated');
        employeeOffice.onDateChange();
        hideLoader();
        $("#O_DecisionDate").on("change", function () {
            employeeOffice.onDateChange();

        });

        $('.form-office').submitForm({
            url: rootPath + 'hrm/employee/postemployeeoffice',
            method: 'post',
            resetForm: false,
            onSuccess: function (response) {
                employeeOffice.get(function () {
                    employeeOffice.create();
                });
            }
        });

    },
    onDateChange: function () {
        var decisionDate = $("#O_DecisionDate").val();
        var serviceDate = $("#O_ServiceDate").val();
        if (serviceDate === "") {
            $("#ServiceDate").val(decisionDate);
        }
        var datefrom = decisionDate.split("-");
        employeeOffice.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        $("#O_ServiceDate").attr('data-disable-before', employeeOffice.disableBefore);
        common.initNpDateMask();
    }
}

$(document).ready(function () {
    employeeOffice.init();
});