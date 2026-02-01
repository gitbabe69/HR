var fieldPostingList = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="field-posting-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav= "field-posting-list"]');
            common.setTitle(localizer("Field Posting List"));
            fieldPostingList.layout();
            fieldPostingList.get(function () {
                fieldPostingList.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container"> 
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="fieldPosting-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    pageNo: 1,
    flag: true,

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/fieldapplication/getfieldapplication?page=' + fieldPostingList.pageNo,
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (!response[0]) {
                        fieldPostingList.flag = false;
                        fieldPostingList.pageNo = 1;
                        return;
                    }

                    response.forEach(function (val) {
                        val.FieldDate = dateMiti.getMiti(val.FieldDate);
                        val.RecommendDate = dateMiti.getMiti(val.RecommendDate);
                        val.ApprovedDate = dateMiti.getMiti(val.ApprovedDate);
                    });

                    if (fieldPostingList.pageNo > 1) {
                        $.merge(fieldPostingList.data, response);
                    }
                    else {
                        fieldPostingList.data = response;
                    }
                    

                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }

                    if (fieldPostingList.flag) {
                        fieldPostingList.pageNo++;
                        fieldPostingList.get(function () {
                            if (fieldPostingList.grid)
                                fieldPostingList.grid.refresh();
                        });
                    }
                });
            }
        });
    },
    print: function () {
        fieldPostingList.grid = $('[data-list="fieldPosting-list"]').dxDataGrid({
            dataSource: fieldPostingList.data,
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
                storageKey: "fieldPosting-list"
            },
            export: {
                enabled: true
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
                    caption: localizer("Office"),
                    visible: false,
                    //showInColumnChooser: false
                },
                {
                    dataField: "Designation",
                    caption: localizer("Designation"),
                    visible: false
                },

                {
                    dataField: "EmployeeName",
                    caption: localizer("Employee"),
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        // $(cellInfo).append(`${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}`);
                        if (options.data.RecommendStatus === 2 && options.data.ApprovedStatus === 2) {
                            //$("<a />").attr("href", "javascript:void(0)").append(options.data.EmployeeName + '[' + options.data.EmployeeNo + ']' + '</br >' + options.data.OfficeName).on("click", function () {
                            //    fieldPostingList.edit(options.data);
                            //}).appendTo(cellInfo);
                            $(cellInfo).append(`<span class="text-primary">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);

                        }
                        else if (options.data.RecommendStatus === 3 || options.data.ApprovedStatus === 3) {
                            $(cellInfo).append(`<span style="color:red">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}`);
                        }

                        $("<a />").attr("href", "javascript:void(0)").append('<span style="float:right" class="text-danger mr-2"><i class="fa fa-info-circle" aria-hidden="true"></i></span>').on("click", function () {
                            fieldPostingList.details(options.data);
                        }).appendTo(cellInfo);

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
                    dataField: "FieldDate",
                    caption: localizer("Field Miti"),
                    allowGrouping: false,
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: "TimeFrom",
                    caption: localizer("Time From"),
                    dataType: "datetime",
                    format: "shortTime",
                    editorOptions: {
                        displayFormat: "shortTime",
                        type: "time"
                    }

                },
                {

                    dataField: "TimeTo",
                    caption: localizer("Time To"),
                    dataType: "datetime",
                    format: "shortTime",
                    editorOptions: {
                        displayFormat: "shortTime",
                        type: "time"
                    }
                },

                {
                    dataField: "RecommendedByName",
                    caption: localizer("Recommend By"),
                    visible: false
                },
                {
                    dataField: "RecommendDate",
                    caption: localizer("Recommend Date"),
                    allowGrouping: false,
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
                    caption: localizer("Approved By")
                },
                {
                    dataField: "ApprovedDate",
                    caption: localizer("Approved Date"),
                    allowGrouping: false
                },
                {
                    dataField: "ApprovedStatus",
                    caption: localizer("Approved Status"),
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.ApprovedStatus === null) {
                            $(cellInfo).text("");
                        }
                        else if (options.data.ApprovedStatus === 1) {
                            $(cellInfo).text(localizer("Processing"));
                        }
                        else if (options.data.ApprovedStatus === 2) {
                            $(cellInfo).text(localizer("Accepted"));
                        }
                        else {
                            $(cellInfo).text(localizer("Rejected"));
                        }
                    }
                },
                {
                    dataField: "ApprovedRemarks",
                    caption: localizer("Approved Remarks"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: "CreatedBy",
                    caption: localizer("Created By"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    width: 'auto',
                    alignment: "center",
                    allowFiltering: false,
                    allowSorting: false,
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            fieldPostingList.delete(options.data);
                        }).appendTo(cellInfo);
                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.EmployeeName}" onclick="fieldPostingList.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                                fieldEntryPosting.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("fieldPosting-list");
                            fieldPostingList.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Field Posting') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');

    },
    edit: function (ctx) {
        let data = common.find(fieldPostingList.data, ctx.Id);
        data.Details = 2;//edited mode
        fieldEntryPosting.create(data);
    },
    details: function (ctx) {
        let data = common.find(fieldPostingList.data, ctx.Id);
        data.Details = 3;//Only details mode
        fieldEntryPosting.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/fieldapplication/deletefieldapplication/' + ctx.Id, ctx.EmployeeName,
            function () {
                fieldPostingList.layout();
                fieldPostingList.get(fieldPostingList.print);
            });
    }
};

$(document).ready(function () {
    fieldPostingList.init();
});