var darbandiservice = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav ="darbandiservice"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav ="darbandiservice"]');
            common.setTitle(localizer("Service"));
            darbandiservice.layout();
            darbandiservice.get(darbandiservice.print);
            
        });
    },

    layout: function () {
        let html = `
                  <div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <div data-list="darbandiService-list"></div>
                        </div>
                    </div>
                </div>
                    `;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdarbandiservice',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    darbandiservice.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        darbandiservice.grid = $('[data-list="darbandiService-list"]').dxDataGrid({
            dataSource: darbandiservice.data,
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
                storageKey: "darbandiService-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            darbandiservice.edit(options.data);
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
                    alignment: 'left'
                },
                {
                    dataField: "Id",
                    caption: localizer("Action"),
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    alignment: 'center',
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            darbandiservice.delete(options.data);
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
                            darbandiservice.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("darbandiService-list");
                            darbandiservice.print();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Service') + ")",
                showNavigationButtons: true,
                showPageSizeSelector: true,
                showInfo: true,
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
            title: data ? localizer("Edit Service") : localizer("Create Service"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-darbandiservice">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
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
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-darbandiservice');
                common.validateForm(frm);
                $("#Name", frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: darbandiservice.data.length > 0 ? Enumerable.from(darbandiservice.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postdarbandiservice',
                    onSuccess: function (response) {
                        _confirm.close();
                        darbandiservice.layout();
                        darbandiservice.get(darbandiservice.print);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(darbandiservice.data, ctx.Id);
        darbandiservice.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletedarbandiservice/' + ctx.Id, ctx.Name,
            function () {
                darbandiservice.layout();
                darbandiservice.get(darbandiservice.print);
            });
    },

}
$(document).ready(function () {
    darbandiservice.init();
});