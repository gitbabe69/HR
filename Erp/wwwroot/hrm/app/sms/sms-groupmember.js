var smsGroupMember = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav ="smsGroupMember"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav ="smsGroupMember"]');
            common.setTitle(localizer("SMS Group Member"));
            smsGroupMember.get(smsGroupMember.layout);
            
        });
    },
    get: function (onSuccess) {
        $.post(rootPath + 'hrm/setup/getsmsgroupmember', function (response) {
            common.parseResponse(response, function (response) {
                smsGroupMember.data = response;
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },
    layout: function () {
        let html = `
                  <div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <div data-list="smsGroupMember-list"></div>
                        </div>
                    </div>
                </div>
                    `;
        common.setWorkspace(html);
        $('[data-list="smsGroupMember-list"]').dxDataGrid({
            dataSource: smsGroupMember.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            //groupPanel: {
            //    visible: true
            //},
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
                visible: true,
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "smsGroupMember-list"
            },
            showRowLines: true,
            showBorders: true,
            groupPanel: { visible: true },
            grouping: {
                autoExpandAll: false
            },
            columns: [
                {
                    dataField: 'EmployeeName',
                    caption: localizer('Name')
                },
                {
                    dataField: 'MobileNumber',
                    caption: localizer('Contact Number'),
                    alignment: 'left'
                },
                {
                    dataField: 'OfficeName',
                    caption: localizer('Office Name')
                },
                {
                    dataField: 'SmsGroupName',
                    caption: localizer('Group Name'),
                    groupIndex: 0
                },
                {
                    dataField: "Id",
                    caption: "Action",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    alignment: 'center',
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Name}" onclick="smsGroupMember.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            smsGroupMember.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("smsGroupMember-list");
                            smsGroupMember.layout();
                        }
                    });
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('SMS Group Member') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },
    create: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer("Add Member To Group"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-smsGroupMember">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Select Group")}" id="SmsGroupId" name="SmsGroupId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId" name="EmployeeId" multiple="multiple" data-req="true"></select>
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                }
                return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                let frm = _confirm.$content.find('.form-smsGroupMember');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                smsGroup.get(function (response) {
                    $('#SmsGroupId').loadList({
                        source: response,
                    });
                });

                employee.getDropdown(function (response) {
                    $('#EmployeeId').loadList({
                        source: response,
                        employeeDD: true,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.splice(0, 1);
                        }
                    })
                });
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-smsGroupMember');

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postsmsgroupmember',
                    onSuccess: function (response) {
                        _confirm.close();
                        smsGroupMember.get(smsGroupMember.layout);
                    }
                });
            }
        });
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletesmsgroupmember/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                smsGroupMember.get(smsGroupMember.layout);
            });
    },
}
$(document).ready(function () {
    smsGroupMember.init();
});