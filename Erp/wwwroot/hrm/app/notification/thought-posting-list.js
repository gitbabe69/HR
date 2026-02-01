var thoughtPostingList = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="thoughtposting-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="thoughtposting-list"]');
            common.setTitle(localizer("Thought Posting List"));
            thoughtPostingList.layout();
            thoughtPostingList.get(thoughtPostingList.print);
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="thought-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/announcement/getthought',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    thoughtPostingList.data = response;
                    thoughtPostingList.data.forEach(function (val) {
                        val.CreatedDate = dateMiti.getMiti(val.CreatedDate);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        thoughtPostingList.grid = $('[data-list="thought-list"]').dxDataGrid({
            dataSource: thoughtPostingList.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            //groupPanel: {
            //    visible: true
            //},
            //columnChooser: {
            //    enabled: true,
            //    mode: "select"
            //},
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
                storageKey: "thought-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Title',
                    caption: localizer('Title'),
                    allowFiltering: false,
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Title).on("click", function () {
                            thoughtPostingList.edit(options.data);
                        }).appendTo(cellInfo);
                    },
                },
                {
                    dataField: 'Description',
                    caption: localizer('Description'),
                    allowFiltering: false
                },
                {
                    dataField: 'CreatedDate',
                    caption: localizer('Thought Date'),
                },
                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    alignment: 'center',
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            thoughtPostingList.delete(options.data);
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
                            thoughtPosting.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("thought-list");
                            thoughtPostingList.print();
                        }
                    });

            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Thought') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },
    edit: function (ctx) {
        let data = common.find(thoughtPostingList.data, ctx.Id);
        thoughtPosting.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/announcement/deletethought/' + ctx.Id, ctx.Title,
            function () {
                thoughtPostingList.layout();
                thoughtPostingList.get(thoughtPostingList.print);
            });
    }

};
$(document).ready(function () {
    thoughtPostingList.init();
});