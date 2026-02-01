var caste = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="caste"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="caste"]');
            common.setTitle(localizer("Caste"));
            caste.layout();
            caste.get(caste.print);
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="caste-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getcaste',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    caste.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        caste.grid = $('[data-list="caste-list"]').dxDataGrid({
            dataSource: caste.data,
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
                storageKey: "caste-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            caste.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: 'left'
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
                            caste.delete(options.data);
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
                            caste.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("caste-list");
                            caste.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Caste') + ")",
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
            title: data ? localizer("Edit Caste") : localizer("Create Caste"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-caste">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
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
                let frm = _confirm.$content.find('.form-caste');
                common.validateForm(frm);
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100);
                }
                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: caste.data.length > 0 ? Enumerable.from(caste.data).max("$.DisplayOrder") + 1 : 1
                };
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);


                frm.submitForm({
                    url: rootPath + 'hrm/setup/postcaste',
                    onSuccess: function (response) {
                        _confirm.close();
                        caste.layout();
                        caste.get(caste.print);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(caste.data, ctx.Id);
        caste.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletecaste/' + ctx.Id, ctx.Name,
            function () {
                caste.layout();
                caste.get(caste.print);
            });
    }

};

$(document).ready(function () {
    caste.init();
});