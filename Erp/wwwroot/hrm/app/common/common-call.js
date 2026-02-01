var eduDivisions = [];
var countries = [];
var provinces = [];
var districts = [];
var localBodies = [];
var transferTypes = [];
var allDepartments = [];
var allOffices = [];
var commonCall = {
    //for education tab of employee division profile
    getDivision: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdivision',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    eduDivisions = response
                });
                if (common.isFunction(onSuccess)) {
                    onSuccess(eduDivisions);
                }
            }
        });
    },
    getCountry: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getcountry',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    countries = response
                });
                if (common.isFunction(onSuccess)) {
                    onSuccess(countries);
                }
            }
        });
    },
    getProvince: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getprovince',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    provinces = response
                });
                if (districts.length === 0) {
                    commonCall.getDistrict();
                }
                if (common.isFunction(onSuccess)) {
                    onSuccess(provinces);
                }
            }
        });
    },
    getDistrict: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdistrict',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    districts = response
                });
                if (localBodies.length === 0) {
                    commonCall.getLocalBody();
                }
                if (common.isFunction(onSuccess)) {
                    onSuccess(districts);
                }
            }
        });
    },
    getLocalBody: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getlocalbody',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    localBodies = response;
                });
                if (common.isFunction(onSuccess)) {
                    onSuccess(localBodies);
                }
            }
        });
    },
    transferType: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/gettransfertype',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    transferTypes = response;
                });
                if (common.isFunction(onSuccess)) {
                    onSuccess(transferTypes);
                }
            }
        });
    },
    getDepartment: function (onSuccess) {
        department.get(function (response) {
            allDepartments = response;
            if (common.isFunction(onSuccess)) {
                onSuccess(allDepartments);
            }
        });
    },
    getOffice: function (onSuccess) {
        office.get(function (response) {
            allOffices = response.OfficeDetail;
            if (common.isFunction(onSuccess)) {
                onSuccess(allOffices);
            }
        });
    },
    setupOfficeDepartmentFilter: function (officeSelector, departmentSelector) {
        commonCall.getDepartment(function (departments) {
            $(departmentSelector).loadList({
                source: departments,
                optionalLabel: localizer('-- All --')
            });
        
            commonCall.getOffice(function (offices) {
                $(officeSelector).loadList({
                    source: offices,
                });
                if (offices.length === 1) {
                    $(officeSelector + " option:eq(1)").attr("selected", "selected");
                    $(officeSelector).trigger('chosen:updated');
                    $(officeSelector).trigger('change');
                }
            });        
        });
        $(officeSelector).off('change.deptFilter').on('change.deptFilter', function () {
            commonCall.filterDepartmentsByOffice($(this).val(), departmentSelector);
        });
    },
    filterDepartmentsByOffice: function (officeId, departmentSelector) {
        if (!officeId) {
            $(departmentSelector).loadList({
                source: allDepartments,
                optionalLabel: localizer('-- All --')
            });
            $(departmentSelector).trigger('chosen:updated');
            return;
        }

        let office = allOffices.find(x => x.Id == officeId);
        if (!office) return;

        let deptIds = [];
        try {
            deptIds = JSON.parse(office.Departments || "[]");
        } catch (e) {
            deptIds = [];
        }

        let departments = allDepartments.filter(d => deptIds.includes(d.Id));

        $(departmentSelector).loadList({
            source: departments,
            optionalLabel: departments.length === 1 ? false : localizer('-- All --')
        });
        $(departmentSelector).trigger('chosen:updated');

        if (departments.length === 1) {
            $(departmentSelector + " option:eq(1)").prop("selected", true);
            $(departmentSelector).trigger('change');
        }
    }
};

$(document).ready(function () {
    commonCall.getDivision();
    commonCall.getCountry();
    commonCall.getProvince();
    commonCall.transferType();
});