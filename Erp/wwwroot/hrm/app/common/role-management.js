var roleManagement = {
    rData: [],
    init: function () {
        permission.getStaticUser().done(function (status) {
            var html = `<div class="card">
	                    <div class="card-header">`;
            //if (status) {
                html += `<button class="button-71 mr-2 userToggle" role="button"><i class="fas fa-exchange-alt"></i></button>`;
            //}
                
                   html += `${localizer('Role Management')}
		                    <span><a href="javascript:;" class="float-right" onclick="roleManagement.getUser()" ><i class="nav-icon i-Reload  text-primary"></a></i></span>
	                    </div>
	                    <div class="card-body">                                
                            <div class="row">
		                        <div class="col-md-4 userToggleChild1">
                                    <div class="mt-2"><span data-subheader="true">* Please select user first</span></div>
			                        <div class="table-responsive mt-3">
				                        <table class="table table-sm">
					                        <tbody data-list="permission"></tbody>
				                        </table>
			                        </div>
		                        </div>
		                        <div class="col-md-8 userToggleChild2">
			                        <div class="table-responsive">
				                        <table class="table table-hover table-sm">
					                        <tbody data-list="user-list"></tbody>
				                        </table>
			                        </div>
		                        </div>
                            </div>
	                    </div>
                    </div> `;
            $('[data-role]').html(html);
            roleManagement.getPermission();
            //roleManagement.getUser();
            roleManagement.print();
            $(".userToggle").on("click", function () {
                $(".user-tab").toggleClass("d-none");
                $(".role-tab").toggleClass("col-md-12");
                $(".role-tab").toggleClass("col-md-7");
                $(".userToggleChild1").toggleClass("col-md-4");
                $(".userToggleChild2").toggleClass("col-md-8");
                $(".userToggleChild1").toggleClass("col-md-6");
                $(".userToggleChild2").toggleClass("col-md-6");
                managePassword.grid.refresh();

            })
        })
    },

    getPermission: function () {
        $.ajax({
            url: hrmRoot + 'user/getpermission',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    let html = '';
                    $(response).each(function () {
                        html += '<tr class=" list-permission"> <td> <input type="hidden" value="" id="UserId"/><input data-id="' + this.Id + '" onchange="roleManagement.updateRole(this)" type="checkbox"  value="true" data-child="permission"><span> ' + localizer(this.DisplayName) + '</span></td></tr>';
                    });
                    $('[data-list="permission"]').html(html);
                    roleManagement.updateCheckbox();
                });
            }
        });
    },

    getUser: function () {
        showLoader();
        $.ajax({
            url: hrmRoot + 'user/moduleuser',
            data: { selected: true },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    roleManagement.rData = response[0].Selected;
                    roleManagement.print();
                });
                hideLoader();
            }
        });
    },

    print: function () {
        managePassword.grid = $('[data-list="user-list"]').dxDataGrid({
            dataSource: roleManagement.rData,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            searchPanel: {
                visible: true,
                width: 250,
                placeholder: localizer("Search..."),
                highlightSearchText: true
            },
            headerFilter: {
                allowSearch: true,
                searchTimeout: 1,
                visible: true
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "user-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [

                {
                    dataField: "Role",
                    caption: localizer("Role"),
                    visible: false,
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Admin"),
                                value: 1
                            },
                            {
                                text: localizer("Office Admin"),
                                value: 2
                            },
                            {
                                text: localizer("Employee"),
                                value: 0
                            }
                        ]
                    },
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.Role === 1) {
                            $(cellInfo).append(`${localizer("Admin")}`);
                        }
                        else if (options.data.Role === 2) {
                            $(cellInfo).append(`${localizer("Office Admin")}`);
                        }
                        else {
                            $(cellInfo).append(`${localizer("Employee")}`);
                        }
                    },
                },
                {
                    dataField: "OfficeName",
                    caption: localizer("Office"),
                    visible: false
                },
                {
                    dataField: "EmpNo",
                    visible: false,
                    showInColumnChooser: false
                },
                {
                    dataField: "Name",
                    caption: localizer("User"),
                    allowFiltering: true,
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="roleManagement.update(this)" class="text-primary mr-2">${options.data.Name} [${options.data.EmpNo}]</a>`);
                    }
                },
                
            ],
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.unshift(
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("user-list");
                            roleManagement.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 150, 300],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('User') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    update: function (ctx) {
        $('[data-subheader]').text($(ctx).text());
        let id = $(ctx).attr('data-id');
        $('#UserId').val(id);
        $('input[type="checkbox"][data-id]').prop("checked", false);
        $.ajax({
            url: hrmRoot + 'user/getpermission',
            data: { userId: id },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (response.length == 0) {
                        roleManagement.updateCheckbox();
                    }
                    $(response).each(function () {
                        $('input[type="checkbox"][data-id="' + this.Id + '"]').prop("checked", true);
                        if (this.Id == 1 || this.Id == 2 || this.Id == 7) {
                            //roleManagement.updateCheckbox(this.Id);
                            roleManagement.updateCheckbox(this.Id);
                        }
                    });
                });
            }
        });

    },

    updateRole: function (ctx) {
   
        if (!$('#UserId').val()) {
            common.displayInfoMessage(localizer("Select user to assign role."));
            return false;
        }
        let id = $(ctx).attr('data-id');
        if (id == 1 || id == 2 || id == 7) {
            if ($(ctx).is(':checked')) {
                roleManagement.updateCheckbox(id, ctx);
            }
            else {
                roleManagement.updateCheckbox(id, ctx);
            }
        }
        $.ajax({
            url: rootPath + 'hrm/user/savepermission',
            method: 'post',
            data: { userId: $('#UserId').val(), permissionId: $(ctx).attr('data-id'), isSelected: $(ctx).is(':checked') }
        });
    },

    updateCheckbox: function (id, ctx) {

        if (id == undefined || $(ctx).is(':unchecked')) {
            if (permission.hasPermission('Administrator')) {
                $('.list-permission:has(input[type="checkbox"][data-id="1"])').show();
                $('.list-permission:has(input[type="checkbox"][data-id="2"])').show();
                $('.list-permission:has(input[type="checkbox"][data-id="7"])').show();
                $('.list-permission:has(input[type="checkbox"][data-id="3"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="4"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="5"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="6"])').hide();
                $('.list-permission input[type="checkbox"][data-id="3"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="4"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="5"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="6"]').prop("checked", false);
            }
            else if (permission.hasPermission('OfficeAdministrator')) {
                $('.list-permission:has(input[type="checkbox"][data-id="1"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="2"])').show();
                $('.list-permission:has(input[type="checkbox"][data-id="3"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="4"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="5"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="6"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="7"])').hide();
                $('.list-permission input[type="checkbox"][data-id="3"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="4"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="5"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="6"]').prop("checked", false);
            }
            else if (permission.hasPermission('DepartmentAdministrator')) {
                $('.list-permission:has(input[type="checkbox"][data-id="1"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="2"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="7"])').show();
                $('.list-permission:has(input[type="checkbox"][data-id="3"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="4"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="5"])').hide();
                $('.list-permission:has(input[type="checkbox"][data-id="6"])').hide();
                $('.list-permission input[type="checkbox"][data-id="3"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="4"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="5"]').prop("checked", false);
                $('.list-permission input[type="checkbox"][data-id="6"]').prop("checked", false);
            }

        }
        else if (id == 1) {
            $('.list-permission:has(input[type="checkbox"][data-id="1"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="2"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="7"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="3"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="4"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="5"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="6"])').show();
            $('.list-permission input[type="checkbox"][data-id="2"]').prop("checked", false);
            //$('.list-permission input[type="checkbox"][data-id="2"]').trigger("change");
        }
        else if (id == 2) {
            $('.list-permission:has(input[type="checkbox"][data-id="1"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="7"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="2"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="3"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="4"])').show();
            //$('.list-permission:has(input[type="checkbox"][data-id="5"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="5"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="6"])').show();
            $('.list-permission input[type="checkbox"][data-id="1"]').prop("checked", false);
            //$('.list-permission input[type="checkbox"][data-id="5"]').prop("checked", false);
            //$('.list-permission input[type="checkbox"][data-id="1"]').trigger("change");
            //$('.list-permission input[type="checkbox"][data-id="4"]').trigger("change");
        }
        else if (id == 7) {
            $('.list-permission:has(input[type="checkbox"][data-id="1"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="2"])').hide();
            $('.list-permission:has(input[type="checkbox"][data-id="7"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="3"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="4"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="5"])').hide();
            //$('.list-permission:has(input[type="checkbox"][data-id="5"])').show();
            $('.list-permission:has(input[type="checkbox"][data-id="6"])').show();
            $('.list-permission input[type="checkbox"][data-id="1"]').prop("checked", false);
            //$('.list-permission input[type="checkbox"][data-id="5"]').prop("checked", false);
            //$('.list-permission input[type="checkbox"][data-id="1"]').trigger("change");
            //$('.list-permission input[type="checkbox"][data-id="4"]').trigger("change");
        }

        if ($('#UserId').val() && (id == 1 || id == 2 || id == 7) && $(ctx).is(':unchecked')) {
            $('.list-permission input[type="checkbox"][data-id="3"]').trigger("change");
            $('.list-permission input[type="checkbox"][data-id="4"]').trigger("change");
            $('.list-permission input[type="checkbox"][data-id="5"]').trigger("change");
            $('.list-permission input[type="checkbox"][data-id="6"]').trigger("change");
        }

    }

};
