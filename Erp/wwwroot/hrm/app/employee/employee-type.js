var employeeType = {
    data: [],
    get: function (onSuccess) {
        $.get(rootPath + 'hrm/setup/GetEmployeeType', function (response) {
            common.parseResponse(response, function (response) {
                employeeType.data = response;
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },
};

$(document).ready(function () {
    department.init();
});