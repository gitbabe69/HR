var level = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav ="level"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav ="level"]');
            common.setTitle(localizer("Level"));
            level.layout();
            level.get(level.print);
            
        });
    },

    layout: function () {
        let html = `
                  <div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <div data-list="level-list"></div>
                        </div>
                    </div>
                </div>
                    `;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getlevel',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    level.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        level.grid = $('[data-list="level-list"]').dxDataGrid({
            dataSource: level.data,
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
                storageKey: "level-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            level.edit(options.data);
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
                            level.delete(options.data);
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
                            level.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("level-list");
                            level.print();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Level') + ")",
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
            title: data ? localizer("Edit Level") : localizer("Create Level"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-level">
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
                let frm = _confirm.$content.find('.form-level');
                common.validateForm(frm);
                $("#Name", frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: level.data.length > 0 ? Enumerable.from(level.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postlevel',
                    onSuccess: function (response) {
                        _confirm.close();
                        level.layout();
                        level.get(level.print);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(level.data, ctx.Id);
        level.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletelevel/' + ctx.Id, ctx.Name,
            function () {
                level.layout();
                level.get(level.print);
            });
    },

}
$(document).ready(function () {
    level.init();
});