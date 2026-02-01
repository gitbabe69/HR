var permission = {
    data: [],
    userOffice: [],
    init: function () {
        permission.getUserOffice();
        if (permission.data.length === 0) {
            $.ajax({
                url: rootPath + 'hrm/user/getpermissions',
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        permission.data = response;
                        //common.manageHistory();
                    });
                }
            });
        } else {
            //common.manageHistory();
        }
    },

    hasPermission: function (key) {
        let _item = $.grep(permission.data, function (idx) {
            return idx.Key === key;
        });
        return _item.length > 0;
    },
    getStaticUser: function () {
        return $.ajax({
            method: "post",
            url: rootPath + 'hrm/user/isstaticuser'
        });
    },
    getUserOffice: function () {
        return $.ajax({
            method: "post",
            url: rootPath + 'hrm/user/getcurrentuseroffice',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    //permission.userOffice = response[0].OfficeId;
                    permission.userOffice = response;
                });
            }
        });
    }
};

$(document).ready(function () {
    permission.init();
});