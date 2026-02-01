var serviceType = {
    data: [],
    grid: null,
    leavegrid: null,
    init: function () {
        $(document).on('click', '[data-nav="service-type"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="service-type"]');
            common.setTitle(localizer("Service Type"));
            //for showing the Employee leave column we need to clear the localstorage
            localStorage.removeItem("service-type");

            serviceType.layout();
            serviceType.get(function (response) {
                serviceType.print(response[0].ServiceTypeDetail, response[0].IsEmpLeaveAllow);
            });
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
            <div class="col-md-12">
                <div class="card-body">
                    <div data-list="service-type"></div>
                </div>
            </div>
        </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getservicetype',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    //serviceType.data = response;
                    serviceType.data = response[0].ServiceTypeDetail;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function (response, IsEmpLeaveAllow) {
        serviceType.grid = $('[data-list = service-type]').dxDataGrid({
            dataSource: response,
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
                visible: true
            },
            filterRow: {
                visible: true
            },
            //stateStoring: {
            //    enabled: true,
            //    type: "localStorage",
            //    storageKey: "service-type"
            //},
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            serviceType.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'Alias',
                    caption: localizer('Alias')
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: "left"
                },
                {
                    dataField: 'Id',
                    caption: localizer('Leave'),
                    visible: IsEmpLeaveAllow,
                    showInColumnChooser: false,
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "80px",
                    alignment: "center",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<button type="button" class="btn btn-addleave btn-primary btn-sm" data-id="${options.value}" data-name="${options.data.Name}"  onclick="serviceType.leaveAdded(this)"><i class="fa fa-plus"></i><span class="hidden-xs hidden-sm"></span> </button>`)
                    }
                },
                {
                    dataField: 'Id',
                    caption: localizer("Action"),
                    alignment: "center",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            serviceType.delete(options.data);
                        }).appendTo(cellInfo);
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
                            serviceType.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("service-type");
                            serviceType.get(function (response) {
                                serviceType.print(response[0].ServiceTypeDetail, response[0].IsEmpLeaveAllow);
                            });
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Service Type') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: data ? localizer("Edit Service Type") : localizer("Create Service Type"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-servicetype">
                                    <input type="hidden" name="Id" id="Id" data-val="true" />
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                      <div class="form-group">
                                         <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" />
                                     </div> 
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
                                    </div>
                                    <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
`;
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

            onContentReady: function () {
                let frm = _confirm.$content.find('.form-servicetype');
                common.validateForm(frm);
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }
                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: serviceType.data != null && serviceType.data.length > 0 ? Enumerable.from(serviceType.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postservicetype',
                    onSuccess: function (response) {
                        _confirm.close();
                        serviceType.layout();
                        serviceType.get(function (response) {
                            serviceType.print(response[0].ServiceTypeDetail, response[0].IsEmpLeaveAllow);
                        });
                    }
                });
            }

        });
    },

    edit: function (ctx) {
        let data = common.find(serviceType.data, ctx.Id);
        serviceType.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteservicetype/' + ctx.Id, ctx.Name,
            function () {
                serviceType.layout();
                serviceType.get(function (response) {
                    serviceType.print(response[0].ServiceTypeDetail, response[0].IsEmpLeaveAllow);
                });
            });
    },

    leaveAdded: function (ctx) {
        let servicetypeId = $(ctx).attr('data-id');
        let servicetypeName = $(ctx).attr('data-name');
        $.ajax({
            url: rootPath + 'hrm/setup/getservicetypeleave',
            data: { servicetypeId: servicetypeId },
            method: 'post',
            success: function (response) {
                common.parseResponse(response, function (gridData) {
                    let _leaveConfirm = $.confirm({
                        closeIcon: true,
                        type: 'purple',
                        escapeKey: 'btnClose',
                        columnClass: 'col-md-6',
                        title: servicetypeName + localizer("'s") + (' ') + localizer("Leave"),
                        content: function () {
                            let html =
                                `<div class="row col-md-12">
                                    <form class="form-servicetypeleave">
                                        <div class="form-group">
                                            <label class="checkbox checkbox-success">
                                                <input type="checkbox" id="IsDefaultLeave" name="IsDefaultLeave"/>
                                                <span>${localizer("Default Leave Type Setting")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                        <div class="form-group" data-list="serviceleave-list"></div>
                                        <div class="form-group">
                                            <label class="checkbox checkbox-success">
                                                <input type="checkbox" id="ApplyInAllEmployee" name="ApplyInAllEmployee" value="true" />
                                                <span>${localizer("Apply In All Employee")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                        <div class="form-group form-footer  float-right">
                                            <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                            <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                        </div>
                                    </form>
                                </div>`;
                            return html;
                        },
                        buttons: {
                            btnClose: {
                                btnClass: 'btn-close-modal',
                                text: 'Close',
                                isHidden: true
                            }
                        },
                        onContentReady: function () {
                            let frm = _leaveConfirm.$content.find('.form-servicetypeleave');
                            serviceType.leavegrid = $('[data-list="serviceleave-list"]').dxDataGrid({
                                dataSource: gridData[0].LeaveDetail,
                                keyExpr: 'Id',
                                showRowLines: true,
                                showBorders: true,
                                editing: {
                                    mode: "cell",
                                    allowUpdating: true,
                                    selectTextOnEditStart: true,
                                    startEditAction: "click"
                                },
                                columns: [
                                    {
                                        dataField: 'Name',
                                        caption: localizer('Leave Category'),
                                        allowEditing: false
                                    },
                                    {
                                        dataField: 'Count',
                                        caption: localizer('Current'),
                                        dataType: "number",
                                        width: '100px',
                                    },
                                ],
                                onRowUpdated: function (e) {
                                    serviceType.leavegrid.refresh(true);
                                }
                            }).dxDataGrid("instance");
                            if (gridData[0].IsDefaultLeave === 1) {
                                $('#IsDefaultLeave').prop("checked", true);
                                $('[data-list="serviceleave-list"]').hide();
                            }
                            $('#IsDefaultLeave').change(function () {
                                if (this.checked) {
                                    $('[data-list="serviceleave-list"]').hide();
                                }
                                else {
                                    $('[data-list="serviceleave-list"]').show();
                                }
                            })
                            frm.submitForm({
                                url: rootPath + 'hrm/setup/postservicetypeleave',
                                method: 'post',
                                beforeSend: function (e, options) {
                                    options.frmData = { model: serviceType.leavegrid.getDataSource()._items, servicetypeId: servicetypeId, IsDefaultLeave: $('#IsDefaultLeave').val(), ApplyInAllEmployee: $("#ApplyInAllEmployee").val() };
                                    options.isFormData = false;
                                    return true;
                                },
                                onSuccess: function (response) {
                                    _leaveConfirm.close();
                                    serviceType.layout();
                                    serviceType.get(function (response) {
                                        serviceType.print(response[0].ServiceTypeDetail, response[0].IsEmpLeaveAllow);
                                    });
                                }
                            });
                        }
                    });
                });
            }
        })
    }

};
$(document).ready(function () {
    serviceType.init();
})