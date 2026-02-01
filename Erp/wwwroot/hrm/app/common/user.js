var userManagement = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="user-management"]', function (e) {
            e.preventDefault();
            if (permission.hasPermission('UserManagement')) {
                common.activateNav(this);
                common.setTitle(localizer("User Management"));
                common.updateUrl("user-management");
                showLoader();
                $.ajax({
                    url: hrmRoot + 'user/moduleuser',
                    success: function (result) {
                        common.parseResponse(result, function (result) {

                            result = result[0];
                            //console.log("result", result);
                            roleManagement.rData = result.Selected;
                            var html = '';
                            html += '<div class="row">';
                            permission.getStaticUser().done(function (status) {
                                //if (status) {
                                    html += 
                                        `<div class="col-md-2 d-none user-tab">
                                            <div class="card" >
                                                <div class="card-header">${localizer('Unassigned User')}</div>
                                                    <select multiple="multiple" id="user-all" class="form-control fh">`;
                                    $.each(result.All, function () {
                                        html += '<option value="' + this.Id + '">' + this.Name + ' [' + this.EmpNo + ']</option>';
                                    });
                                    html +=
                                        `           </select>
                                                </div>
                                            </div>
                                        <div Class="col-md-1 d-none m-auto user-tab">
                                            <div Class="center">
                                                <button type="button" class=" grant btn tbn-primary btn-block btn-light btn-rounded m-1"><span Class="fa fa-arrow-right"></span></button>
                                                <button type="button" class=" revoke btn tbn-primary btn-block btn-light btn-rounded m-1"><span Class="fa fa-arrow-left"></span></button>
                                            </div>
                                        </div>
                                        <div Class="col-md-2 d-none user-tab">
                                            <div class="card">
                                                <div class="card-header">${localizer('Assigned User')}</div>
                                                    <select multiple="multiple" id="user-selected" class="form-control fh">`;
                                    $.each(result.Selected, function () {
                                        html += '<option value="' + this.Id + '">' + this.Name + ' [' + this.EmpNo + ']</option>';
                                    });
                                    html +=
                                           `        </select>
                                                </div>
                                            </div>`;
                                //}
                                html +=
                                    `   <div class="col-md-12 role-tab" data-role>
                                        </div>
                                    </div>`;
                                $('[data-area="work-space"]').html(html);
                                roleManagement.init();
                            });
                        });
                        hideLoader();
                    }
                });
            }

            $(document).on('click', '.grant', function () {
                userManagement.grant();
            });

            $(document).on('dblclick', '#user-all', function () {
                userManagement.grant();
            });

            $(document).on('click', '.revoke', function () {
                userManagement.revoke();
            });

            $(document).on('dblclick', '#user-selected', function () {
                userManagement.revoke();
            });
            
        });
    },

    grant: function () {
        let vals = $('#user-all').val();
        if (vals.length === 0)
            return false;
        $.ajax({
            url: hrmRoot + 'user/grantrevoke',
            type: 'post',
            data: { id: vals },
            success: function () {
                let options = $.grep($("option", "#user-all"), function (i) {
                    return vals.indexOf($(i).attr("value")) !== -1;
                });
                $(options).each(function () {
                    $(this).appendTo($("#user-selected"));
                });
                roleManagement.getUser();
            }
        });

    },

    revoke: function () {
        let vals = $('#user-selected').val();
        if (vals.length === 0)
            return false;
        $.ajax({
            url: hrmRoot + 'user/grantrevoke',
            type: 'post',
            data: { id: vals },
            success: function () {
                let options = $.grep($("option", "#user-selected"), function (i) {
                    return vals.indexOf($(i).attr("value")) !== -1;
                });
                $(options).each(function () {
                    $(this).appendTo($("#user-all"));
                });
                roleManagement.getUser();
            }
        });

    },

    getModuleUsers: function (onSuccess) {
        if (userManagement.data.length === 0) {
            $.ajax({
                url: rootPath + 'hrm/user/moduleuser',
                data: { selected: true },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        userManagement.data = response[0].Selected;
                        if (common.isFunction(onSuccess)) {
                            onSuccess(userManagement.data);
                        }
                    });
                }
            });
        } else if (common.isFunction(onSuccess)) {
            onSuccess(userManagement.data);
        }
    }

};
var managePassword = {
    data: [],
    grid: null,
    multiOfficeApp: false,
    //multiOfficeApp: false,
    init: function () {
        $(document).on('click', '[data-nav="userpassword"]', function (e) {
            e.preventDefault();
            common.activateNav(this);
            common.setTitle(localizer("Manage Users"));
            if (permission.hasPermission('UserManagement')) {
                globalSetting.get(function (data) {
                    managePassword.multiOfficeApp = data.IsMultiOfficeForOfficeAdminApplicable;
                    managePassword.layout();
                    managePassword.getUser();
                    managePassword.print();
                });
            }
            
        })
    },

    layout: function () {
        let html =  
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">                               
                        <div data-list = "managePassword-list"></div>
                    </div>
                </div>
            </div>`;
            common.setWorkspace(html);   
    },

    getUser: function () {
        showLoader();
        $.ajax({
            url: rootPath + 'hrm/user/moduleuser',
            data: { selected: true },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    managePassword.data = response[0].Selected;
                    managePassword.print();
                });
                hideLoader();
            }
        });
    },
    print: function () {
        managePassword.grid = $('[data-list="managePassword-list"]').dxDataGrid({
            dataSource: managePassword.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            searchPanel: {
                visible: true,
                width: 300,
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
                storageKey: "managePassword-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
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
                    caption: localizer("Name"),
                    allowFiltering: true,
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`${options.data.Name} [${options.data.EmpNo}]`);
                    }
                },
                {
                    dataField: "UserName",
                    caption: localizer("UserName"),
                    allowFiltering: true,                 
                },

                {
                    dataField: "Email",
                    caption: localizer('Email')
                },

                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    width: 'auto',
                    alignment: 'center',
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    cellTemplate: function (cellInfo, options) {
                        if (IdtyApp === "False") {
                            $("<a />").attr("href", "javascript:void(0)").append(`<p class="btn btn-sm btn-primary"><i class="nav-icon fas fa-unlock-alt font-weight-bold"></i> ${localizer('Reset Password')}</p>`).on("click", function () {
                                managePassword.changePassword(options.data);
                            }).appendTo(cellInfo);
                            $("<a />").attr("href", "javascript:void(0)").append(` <p class="btn btn-sm btn-primary"><i class="nav-icon fas fa-user-times font-weight-bold"></i> ${localizer('Change Username')}</p>`).on("click", function () {
                                managePassword.changeUsername(options.data);
                            }).appendTo(cellInfo);
                        }
                        if (managePassword.multiOfficeApp && permission.hasPermission('Administrator')) {
                            $(`<button class='btn btn-sm btn-primary ml-1' ${!options.data.OfficeAdmin ? "disabled":""} />`).append(`<i class="nav-icon fas fa-building font-weight-bold"></i> ${localizer('Change Office')}`).on("click", function () {
                                if (options.data.OfficeAdmin) {
                                    managePassword.changeOfficePermission(options.data);
                                }
                            }).appendTo(cellInfo);
                        }
                    }
                }
            ],
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.unshift(
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("managePassword-list");
                            managePassword.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Manage Users') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },
    changePassword: function (ctx) {
        $('#ModelTitle').html(localizer('Reset Password') +' (<strong><i>' + ctx.Name + '</i></strong>)');
        html = `<form class="changepassword">
                    <div class="row">
                        <div class="form-group col-md-12">
                            <input type="hidden" id="Id" value="" />
                            <input type="password" class="form-control form-control-sm" data-req="true" data-label="${localizer('New password')}" id="NewPassword" />
                        </div>
                        <div class="form-group col-md-12">
                            <input type="password" class="form-control form-control-sm" data-req="true" data-label="${localizer('Confirm password')}" id="ConfirmPassword"  />
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="submit" class="btn btn-primary">${localizer('Submit')}</button>
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">${localizer('Close')}</button>
                    </div>
                </form>`;
        $('.modal-body').html(html);
        $('#Model').modal('show');
        $('#Id').val(ctx.Id);
        common.validateForm('.changepassword');
        
        $('.changepassword').submitForm({
            url: rootPath + 'hrm/user/changepassword',
            onSuccess: function (response) {
                common.resetForm('.changepassword');
                $('#Model').modal('hide');
            }
        })
    },

    changeUsername: function (ctx) {
        $('.modal-dialog').removeClass("modal-lg");
        $('#Model .modal-footer').hide();
        $('.modal-title').html(localizer('Change Username') + ' (<strong><i>' + ctx.Name + '</i></strong> )');
        html = `<span style="margin-left: 80px; color: red;">${localizer('Note: User Must Logoff After Changing Username')}</span>
                <form class="changeusername">
                    <div class="row">
                        <div class="form-group col-md-12">
                            <input type="hidden" id="Id" value="" />
                            <input type="text" class="form-control form-control-sm" data-req="true" data-label="${localizer('New UserName')}" id="Username" />
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="submit" class="btn btn-primary">${localizer('Submit')}</button>
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">${localizer('Close')}</button>
                    </div>
                </form>`;
        $('.modal-body').html(html);
        $('#Model').modal('show');
        $('#Id').val(ctx.Id);
        common.validateForm('.changeusername');

        $('.changeusername').submitForm({
            url: rootPath + 'hrm/user/changeusername',
            onSuccess: function (response) {
                common.resetForm('.changeusername');
                $('#Model').modal('hide');
                $('[data-dismiss="modal"]').trigger('click');
                managePassword.getUser();
            }
        })
    },

    changeOfficePermission: function (ctx) {
        let userId = ctx.Id;
        $.ajax({
            url: rootPath + 'hrm/user/getauthorizedoffice',
            data: { "Id": userId },
            success: function (response) {
                common.parseResponse(response, function (data) {
                    $('.modal-dialog').removeClass("modal-lg");
                    $('#Model .modal-footer').hide();
                    $('.modal-title').html(localizer('Change Office Permission') + ' (<strong><i>' + ctx.Name + '</i></strong> )');
                    html = `<span style="margin-left: 80px; color: red;">${localizer('Note: User Must Logoff After Permission Changes')}</span>
                    <form class="changeOfficePermission-Popup">
                        <div class="row">
                            <div class="form-group col-md-12">
                                <input type="hidden" id="Id" value="" />
                                <select class="form-control form-control-sm chosen-select" data-req="true data-label="${localizer("Office")}" id="AuthorizedOffice" name="AuthorizedOffice" multiple="multiple"></select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="submit" class="btn btn-primary">${localizer('Submit')}</button>
                            <button type="button" class="btn btn-secondary" data-dismiss="modal">${localizer('Close')}</button>
                        </div>
                    </form>`;
                    $('.modal-body').html(html);
                    $('#Model').modal('show');
                    $('#Id').val(userId);
                    common.validateForm('.changeOfficePermission-Popup');
                    $(".chosen-select").chosen({ width: "100%" });
                    office.get(function (response) {
                        $('#AuthorizedOffice').loadList({
                            source: response.OfficeDetail,
                            optionalLabel: false,
                            afterLoad: function () {
                                if (data.length > 0) {
                                    setTimeout(function () {
                                        common.populateMultiSelect('#AuthorizedOffice', data ? data[0].AuthorizedOffice : null);
                                        $('#AuthorizedOffice').trigger('chosen:updated');
                                    }, 100);
                                }
                            }
                        });
                    });

                    $('.changeOfficePermission-Popup').submitForm({
                        url: rootPath + 'hrm/user/changeauthorizedoffice',
                        method: 'post',
                        onSuccess: function (response) {
                            common.resetForm('.changeOfficePermission-Popup');
                            $('#Model').modal('hide');
                            $('[data-dismiss="modal"]').trigger('click');
                            managePassword.getUser();
                        }
                    })
                });
            }
        });
    }
}

$(document).ready(function () {
    userManagement.init();
    managePassword.init();
});