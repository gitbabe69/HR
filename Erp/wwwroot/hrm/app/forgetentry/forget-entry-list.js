var forgetEntryList = {
    data: [],
    grid: null,
    popup: null,
    init: function () {
        $(document).on('click', '[data-nav="forgetentry-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="forgetentry-list"]');
            common.setTitle(localizer("Forget Entry List"));
            forgetEntryList.layout();
            forgetEntryList.get(function () {
                forgetEntryList.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="forgetEntry-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    pageNo: 1,
    flag: true,
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/forgetentryapplication/getforgetentryapplication?page=' + forgetEntryList.pageNo,
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (!response[0]) {
                        forgetEntryList.flag = false;
                        forgetEntryList.pageNo = 1;
                        return;
                    }

                    response.forEach(function (val) {
                        val.ForgotDate = dateMiti.getMiti(val.ForgotDate);
                        val.RecommendDate = dateMiti.getMiti(val.RecommendDate);
                        val.ApprovedDate = dateMiti.getMiti(val.ApprovedDate);
                    });

                    if (forgetEntryList.pageNo > 1) {
                        $.merge(forgetEntryList.data, response);

                    }
                    else
                        forgetEntryList.data = response;


                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }

                    if (forgetEntryList.flag) {
                        forgetEntryList.pageNo++;
                        forgetEntryList.get(function () {
                            if (forgetEntryList.grid)
                                forgetEntryList.grid.refresh();
                        });
                    }
                });
            }
        });
    },

    print: function () {
        forgetEntryList.grid = $('[data-list="forgetEntry-list"]').dxDataGrid({
            dataSource: forgetEntryList.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            columnChooser: {
                enabled: true,
                mode: "select",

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
                storageKey: "forgetEntry-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: "DisplayDocNo",
                    caption: localizer("Document No."),
                    visible: false,
                },
                {
                    dataField: "EmployeeNo",
                    visible: false,
                    showInColumnChooser: false
                },
                {
                    dataField: "OfficeName",
                    visible: false,
                    //showInColumnChooser: false
                },
                {
                    dataField: "Designation",
                    caption: localizer("Designation"),
                    visible: false
                },
                {
                    dataField: 'EmployeeName',
                    caption: localizer('Employee'),
                    allowGrouping: true,
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.RecommendStatus === 2 && options.data.ApprovedStatus === 2) {
                            $("<a />").attr("href", "javascript:void(0)").append(options.data.EmployeeName + '[' + options.data.EmployeeNo + ']' + '</br >' + options.data.OfficeName).on("click", function () {
                                forgetEntryList.edit(options.data);
                            }).appendTo(cellInfo);
                            //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="forgetEntryList.edit(this)" class="text-primary mr-2">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</a>`);
                        }
                        else if (options.data.RecommendStatus === 3) {
                            $(cellInfo).append(`<span style="color:red">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);
                        }
                        else if (options.data.ApprovedStatus === 3) {
                            $(cellInfo).append(`<span style="color:red">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}`);
                        }
                        $("<a />").attr("href", "javascript:void(0)").append('<span style="float:right" class="text-danger mr-2"><i class="fa fa-info-circle" aria-hidden="true"></i></span>').on("click", function () {
                            forgetEntryList.details(options.data);
                        }).appendTo(cellInfo);
                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="forgetEntryList.details(this)" class="text-danger mr-2"><i class="fa fa-info-circle" aria-hidden="true" ></i></a>`);

                    }
                },
                {
                    dataField: "Subject",
                    caption: localizer("Subject"),
                    width: 150,
                    allowGrouping: false
                },
                {
                    dataField: "Remarks",
                    caption: localizer("Purpose"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: "CheckType",
                    caption: localizer('Check Type'),
                    alignment: "left",
                    customizeText: function (option) {
                        if (option.value === 1) {
                            return localizer("Check In");
                        }
                        else if (option.value === 2) {
                            return localizer("Check Out");
                        }
                        else if (option.value === 3) {
                            return localizer("Break In");
                        }
                        else if (option.value === 4) {
                            return localizer("Break Out");
                        }
                    }
                },
                {
                    dataField: "ForgotDate",
                    caption: localizer("Forgot Date"),
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: "ForgotTime",
                    caption: localizer("Forgot Time"),
                    dataType: "datetime",
                    format: "shortTime",
                    editorOptions: {
                        displayFormat: "shortTime",
                        type: "time"
                    }
                },
                {
                    dataField: "RecommendByName",
                    caption: localizer("Recommend By"),
                    visible: false
                },   
                {
                    dataField: "RecommendDate",
                    caption: localizer("Recommend Date"),
                    visible: false
                },
                {
                    dataField: "RecommendStatus",
                    caption: localizer("Recommend Status"),
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.RecommendStatus === 1) {
                            $(cellInfo).text(localizer("Processing"));
                        }
                        else if (options.data.RecommendStatus === 2) {
                            $(cellInfo).text(localizer("Accepted"));
                        }
                        else {
                            $(cellInfo).text(localizer("Rejected"));
                        }
                    },
                    visible: false
                },
                
                {
                    dataField: "RecommendRemarks",
                    caption: localizer("Recommend Remarks"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: "ApprovedByName",
                    caption: localizer("Approved By"),
                },
                {
                    dataField: "ApprovedDate",
                    caption: localizer("Approved Date")
                },
                {
                    dataField: "ApprovedStatus",
                    caption: localizer("Approved Status"),
                    allowGrouping: false,
                    alignment:"left",
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.ApprovedStatus === null) {
                            $(cellInfo).text("");
                        }
                        else if (options.data.ApprovedStatus === 1)
                        {
                            $(cellInfo).text(localizer("Processing"));
                        }
                        else if (options.data.ApprovedStatus === 2) {
                            $(cellInfo).text(localizer("Accepted"));
                        }
                        else if (options.data.ApprovedStatus === 3){
                            $(cellInfo).text(localizer("Rejected"));
                        }
                    }
                },
                {
                    dataField: "CreatedBy",
                    caption: localizer("Created By"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: "ApprovedRemarks",
                    caption: localizer("Approved Remarks"),
                    allowGrouping: false,
                    visible: false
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
                            forgetEntryList.delete(options.data);
                        }).appendTo(cellInfo);
                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.EmployeeName}" onclick="forgetEntryList.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                            forgetEntryPosting.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("forgetEntry-list");
                            forgetEntryList.layout();
                            forgetEntryList.get(function () {
                                forgetEntryList.print();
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
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Forget Entry') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    edit: function (ctx) {
        var data = common.find(forgetEntryList.data, ctx.Id);
        data.Details = 2;//edited mode
        forgetEntryPosting.create(data);
    },

    details: function (ctx) {
        let data = common.find(forgetEntryList.data, ctx.Id);
        data.Details = 3;//Detail Mode
        forgetEntryPosting.create(data);

    },

    delete: function (ctx) {
        debugger;
        common.deleteData(rootPath + 'hrm/forgetentryapplication/deleteforgetentryapplication/' + ctx.Id, ctx.EmployeeName,
            function () {
                forgetEntryList.layout();
                forgetEntryList.get(function () {
                    forgetEntryList.print();
                });
            });
    }
};
$(document).ready(function () {
    forgetEntryList.init();
});