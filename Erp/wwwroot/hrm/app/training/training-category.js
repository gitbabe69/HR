var trainingCategory = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="training-category"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="training-category"]');
            common.setTitle(localizer("Training Category"));
            trainingCategory.layout();
            trainingCategory.get(function () {
                trainingCategory.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="trainingcategory-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/gettrainingcategory',
            success: function (response) {
                common.parseResponse(response, function (response) {                   
                    trainingCategory.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        trainingCategory.grid = $('[data-list="trainingcategory-list"]').dxDataGrid({
            dataSource: trainingCategory.data,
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
                storageKey: "trainingcategory-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            trainingCategory.edit(options.data);
                        }).appendTo(cellInfo);
                    }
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
                            trainingCategory.delete(options.data);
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
                            trainingCategory.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("trainingcategory-list");
                            trainingCategory.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Training category') + ")",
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
            title: data ? localizer("Edit Training Category") : localizer("Create Training Category"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-trainingCategory">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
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
                let frm = _confirm.$content.find('.form-trainingCategory');
                common.validateForm(frm);
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100);
                }
              
                frm.submitForm({
                    url: rootPath + 'hrm/setup/posttrainingcategory',
                    onSuccess: function (response) {
                        _confirm.close();
                        trainingCategory.layout();
                        trainingCategory.get(trainingCategory.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(trainingCategory.data, ctx.Id);
        trainingCategory.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletetrainingcategory/' + ctx.Id, ctx.Name,
            function () {
                trainingCategory.layout();
                trainingCategory.get(trainingCategory.print);
            });
    }
}
$(document).ready(function () {
    trainingCategory.init();
});