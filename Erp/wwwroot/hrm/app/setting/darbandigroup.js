var darbandigroup = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="darbandigroup"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="darbandigroup"]');
            common.setTitle(localizer("Group"));
            darbandigroup.layout();
            darbandigroup.get(function (response) {
                darbandigroup.print(response);
            });
            
        });
    },

    layout: function () {
        html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="darbandiGroup-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdarbandigroup',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    darbandigroup.data = response
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    getAccDGId: function (onSuccess,DGId) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdarbandigroupbydarbandiserviceid',
            data: { Id: DGId },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function (response) {
        darbandigroup.grid = $('[data-list="darbandiGroup-list"]').dxDataGrid({
            dataSource: response,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            groupPanel: {
                visible: true
            },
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
                storageKey: "darbandiGroup-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            darbandigroup.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'Alias',
                    caption: localizer('Alias'),
                    allowGrouping: false
                },
                {
                    dataField: 'DarbandiServiceName',
                    caption: localizer('Service')
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: "left",
                    allowGrouping: false
                },
                {
                    dataField: "Id",
                    caption: localizer("Action"),
                    alignment: "center",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            darbandigroup.delete(options.data);
                        }).appendTo(cellInfo);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        location: "after",
                        widget: "dxButton",
                        options: {
                            text: localizer("Add New"),
                            width: 136,
                            onClick: function (e) {
                                darbandigroup.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("darbandiGroup-list");
                            darbandigroup.get(function (response) {
                                darbandigroup.print(response);
                            });
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Group') + ")",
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
            title: data ? localizer("Edit Group") : localizer("Create Group"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-darbandigroup">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service")}" data-req="true" id="DarbandiServiceId" name="DarbandiServiceId"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                     <div class="form-group">
                                         <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" />
                                     </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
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
                    text: localizer("Close"),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-darbandigroup');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $("#Name", frm).focus();

                darbandiservice.get(function (response) {
                    $('#DarbandiServiceId').loadList({
                        source: response,
                        selectedValue: data ? data.DarbandiServiceId : null,
                    });
                    if (response.length === 1) {
                        $("#DarbandiServiceId option:eq(1)").attr("selected", "selected");
                    }
                });

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: darbandigroup.data != null && darbandigroup.data.length > 0 ? Enumerable.from(darbandigroup.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#DarbandiServiceId').trigger('chosen:updated');
                    }, 100)
                }

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postdarbandigroup',
                    onSuccess: function (response) {
                        _confirm.close();
                        darbandigroup.layout();
                        darbandigroup.get(function (response) {
                            darbandigroup.print(response);
                        });
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(darbandigroup.data, ctx.Id);
        darbandigroup.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletedarbandigroup/' + ctx.Id, ctx.Name,
            function () {
                darbandigroup.layout();
                darbandigroup.get(function (response) {
                    darbandigroup.print(response);
                });
            });
    }
};
$(document).ready(function () {
    darbandigroup.init();
});