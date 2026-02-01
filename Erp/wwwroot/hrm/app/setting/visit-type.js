var visitType = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-nav="visit-type"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="visit-type"]');
            common.setTitle(localizer("Visit Type"));
            visitType.layout();
            visitType.get(visitType.print);
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
            <div class="col-md-12">
                <div class="card-body">
                    <div data-list="visit-type"></div>
                </div>
            </div>
        </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getvisittype',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    visitType.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        visitType.grid = $('[data-list = visit-type]').dxDataGrid({
            dataSource: visitType.data,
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
                visible: true,
                allowSearch: true,
                searchTimeout: 1
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "visit-type"
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Name',
                caption: localizer('Name'),
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                        visitType.edit(options.data);
                    }).appendTo(cellInfo);
                }
            },
            {
                dataField: 'Alias',
                caption: localizer('Alias')
            },
            {
                dataField: 'Remarks',
                caption: localizer('Remarks')
            },
            {
                alignment: "left",
                dataField: 'DisplayOrder',
                caption: localizer('Display Order')
            },
            {
                dataField: 'Id',
                caption: localizer("Action"),
                width: "auto",
                alignment: "center",
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                        visitType.delete(options.data);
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
                            visitType.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("visit-type");
                            visitType.print();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Visit Type') + ")",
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
            title: data ? localizer("Edit Visit Type") : localizer("Create Visit Type"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-visittype">
                                    <input type="hidden" name="Id" id="Id" data-val="true" />
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" name="Name"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" name="Alias"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" name="DisplayOrder"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Remarks")}" class="form-control" id="Remarks" name="Remarks"/>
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
                let frm = _confirm.$content.find('.form-visittype');
                common.validateForm(frm);
                $('#Name', frm).focus()

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: visitType.data.length > 0 ? Enumerable.from(visitType.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postvisitType',
                    onSuccess: function (response) {
                        _confirm.close();
                        visitType.layout();
                        visitType.get(visitType.print);
                    }
                });
            }

        });
    },

    edit: function (ctx) {
        let data = common.find(visitType.data, ctx.Id);
        visitType.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletevisittype/' + ctx.Id, ctx.Name,
            function () {
                visitType.layout();
                visitType.get(visitType.print);
            });
    },

};
$(document).ready(function () {
    visitType.init();
})