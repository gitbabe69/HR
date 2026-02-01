var shift = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-nav="shift"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="shift"]');
            common.setTitle(localizer("Shift"));
            shift.layout();
            shift.get(shift.print);
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="shift-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getshift',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    shift.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        shift.grid = $('[data-list="shift-list"]').dxDataGrid({
            dataSource: shift.data,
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
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "shift-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Name',
                caption: localizer('Name'),
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                        shift.edit(options.data);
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
                width: "auto",
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                        shift.delete(options.data);
                    }).appendTo(cellInfo);
                   // $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Name}" onclick="shift.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                            shift.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem('shift-list');
                            shift.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Shift') + ")",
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
            title: data ? localizer("Edit Shift") : localizer("Create Shift"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-shift">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-rounded" data-val="true" data-req="true" data-label="${localizer("Name")}" name="Name" id="Name">
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-rounded" data-val="true" data-req="true" data-label="${localizer("Display Order")}" name="DisplayOrder" id="DisplayOrder">
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                    <div class="form-group">
                                      <div class="form-check">
                                        <input type="checkbox" class="form-check-input" data-label="${localizer("IsMultiDay ?")}" id="IsMultiDay" name="IsMultiDay" value="true">
                                         <label class="form-check-label" for="IsMultiDay"> ${localizer("IsMultiDay ?")} </label>
                                      </div>
                                    </div>
                                </form>
                            </div>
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
                let frm = _confirm.$content.find('.form-shift');
                common.validateForm(frm);
                $('#ShiftName', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }

                var DNo = {
                    DisplayOrder: shift.data.length > 0 ? Enumerable.from(shift.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find("#DisplayOrder").val(DNo.DisplayOrder);
                frm.submitForm({
                    url: rootPath + 'hrm/setup/postshift',
                    onSuccess: function (response) {
                        _confirm.close();
                        shift.layout();
                        shift.get(shift.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(shift.data, ctx.Id);
        shift.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteshift/' + ctx.Id, ctx.Name,
            function () {
                shift.layout();
                shift.get(shift.print);
            });
    }
};

$(document).ready(function () {
    shift.init();
});