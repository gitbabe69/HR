var announcementNoticeList = {
    data: [],
    grid: null,
    popup: null,
    init: function () {
        $(document).on('click', '[data-nav ="announcement-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="announcement-list"]');
            common.setTitle(localizer("Announcement/Notice List"));
            announcementNoticeList.layout();
            announcementNoticeList.get(function () {
                announcementNoticeList.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="announcementNotice-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    pageNo: 1,
    flag: true,
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/announcement/getannouncementnotice?page=' + announcementNoticeList.pageNo,
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (!response[0]) {
                        announcementNoticeList.flag = false;
                        announcementNoticeList.pageNo = 1;
                        return;
                    }

                    response.forEach(function (val) {
                        val.CreatedDate = dateMiti.getMiti(val.CreatedDate);                        
                    });

                    if (announcementNoticeList.pageNo > 1) {
                        $.merge(announcementNoticeList.data, response);

                    }
                    else
                        announcementNoticeList.data = response;

                    announcementNoticeList.pageNo++;

                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }

                    if (announcementNoticeList.flag)
                        announcementNoticeList.get(function () {
                            if (announcementNoticeList.grid)
                                announcementNoticeList.grid.refresh();
                        });
                });
            }
        });
    },
    print: function () {
        announcementNoticeList.grid = $('[data-list="announcementNotice-list"]').dxDataGrid({
            dataSource: announcementNoticeList.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            groupPanel: {
                visible: true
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
                storageKey: "announcementNotice-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [                
                {
                    dataField: "Title",
                    caption: localizer("Title"),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Title).on("click", function () {
                            announcementNoticeList.edit(options.data);
                        }).appendTo(cellInfo);
                    }

                },
                {
                    dataField: "CreatedDate",
                    caption: localizer("Announcement Miti")
                },
                {
                    dataField: "OfficeName",
                    caption: localizer("Office") ,
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.OfficeId === "[0]") {
                            $(cellInfo).text(localizer("All"));
                        }
                        else {
                            $(cellInfo).text(options.data.OfficeName);
                        }
                    }
                },
                {
                    dataField: "EmployeeName",
                    caption: localizer("Employee"),
                    cellTemplate: function (cellInfo, options) {
                        //console.log(options);
                        if (options.data.OfficeId === "[0]") {
                            $(cellInfo).text(localizer("All"));
                        }
                        else {
                            $(cellInfo).text(options.data.EmployeeName);
                        }
                    }
                },
                //{
                //    dataField: "Description",
                //    caption: localizer("Description")
                //},
                {
                    dataField: "Type",
                    caption: localizer("Type"),
                    alignment:"left",
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.Type === 1) {
                            $(cellInfo).text(localizer("Request"));
                        }
                        else if (options.data.Type === 2) {
                            $(cellInfo).text(localizer("Notice"));
                        }
                        else if (options.data.Type === 3) {
                            $(cellInfo).text(localizer("Announcement"));
                        }
                    },
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Request"),
                                value: 1
                            },
                            {
                                text: localizer("Notice"),
                                value: 2
                            },
                            {
                                text: localizer("Announcement"),
                                value: 3
                            }
                        ]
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
                            announcementNoticeList.delete(options.data);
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
                            announcementNoticeEntry.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("announcementNotice-list");
                            announcementNoticeList.layout();
                            announcementNoticeList.get(function () {
                                announcementNoticeList.print();
                            });
                        }
                    }
                );
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Announcement/Notice') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },
    edit: function (ctx) {
        var data = common.find(announcementNoticeList.data, ctx.Id);
        announcementNoticeEntry.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/announcement/deleteannouncementnotice/' + ctx.Id, ctx.EmployeeName,
            function () {
                announcementNoticeList.layout();
                announcementNoticeList.get(function () {
                    announcementNoticeList.print();
                });
            });
    }
};
$(document).ready(function () {
    announcementNoticeList.init();
});