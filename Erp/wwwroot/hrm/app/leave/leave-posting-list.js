var leavePostingList = {
    data: [],
    grid: null,
    popup: null,
    init: function () {
        $(document).on('click', '[data-nav="leaveposting-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="leaveposting-list"]');
            common.setTitle(localizer("Leave Posting List"));
            leavePostingList.layout();
            leavePostingList.get(function () {
                leavePostingList.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container"> 
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="leavePosting-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    pageNo: 1,
    flag: true,
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/leaveapplication/getleaveapplication?page=' + leavePostingList.pageNo,
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (!response[0]) {
                        leavePostingList.flag = false;
                        leavePostingList.pageNo = 1;
                        return;
                    }

                    response.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                        val.RecommendDate = dateMiti.getMiti(val.RecommendDate);
                        val.ApprovedDate = dateMiti.getMiti(val.ApprovedDate);
                    });

                    if (leavePostingList.pageNo > 1) {
                        $.merge(leavePostingList.data, response);

                    }
                    else
                        leavePostingList.data = response;
                    

                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }

                    if (leavePostingList.flag) {
                        leavePostingList.pageNo++;
                        leavePostingList.get(function () {
                            if (leavePostingList.grid)
                                leavePostingList.grid.refresh();
                        });
                    }
                });
            }
        });
    },

    print: function () {
        leavePostingList.grid = $('[data-list="leavePosting-list"]').dxDataGrid({
            dataSource: leavePostingList.data,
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
                storageKey: "leavePosting-list"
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
                        if (options.data.RecommendStatus === 2 && options.data.ApprovedStatus === 2) {
                            //$("<a />").attr("href", "javascript:void(0)").append(options.data.EmployeeName + '[' + options.data.EmployeeNo + ']' + '</br >' + options.data.OfficeName).on("click", function () {
                            //    leavePostingList.edit(options.data);
                            //}).appendTo(cellInfo);
                            $(cellInfo).append(`<span class="text-primary">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);

                            if (options.data.IsLeaveAndVisitPrintApplicable === true) {
                                $("<a />").attr("href", "javascript:void(0)").append('<span style="float:right" class="text-primary mr-2"><i class="fas fa-print"></i></span>').on("click", function () {
                                    leaveApplication.print(options.data)
                                }).appendTo(cellInfo);
                            }
                           //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="leavePostingList.edit(this)" class="text-primary mr-2">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</a>`);
                        }
                        else if (options.data.RecommendStatus === 3 && options.data.ApprovedStatus === 3) {

                            $(cellInfo).append(`<span style="color:red">${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}</span>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.EmployeeName} [${options.data.EmployeeNo}] </br>${options.data.OfficeName}`);
                        }

                        $("<a />").attr("href", "javascript:void(0)").append('<span style="float:right" class="text-danger mr-2"><i class="fa fa-info-circle" aria-hidden="true"></i></span>').on("click", function () {
                            leavePostingList.details(options.data);
                        }).appendTo(cellInfo);
                        //$(cellInfo).append(`<span style="float:right"><a href="javascript:;" data-id="${options.data.Id}" onclick="leavePostingList.details(this)" class="text-danger mr-2"><i class="fa fa-info-circle" aria-hidden="true"></i></a></span>`);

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
                    dataField: "LeaveTypeName",
                    caption: localizer("Leave Type")
                },
                {
                    dataField: "DateFrom",
                    caption: localizer("From Miti"),
                    allowGrouping: false,
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: "DateTo",
                    caption: localizer("To Miti"),
                    allowGrouping: false,
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: "TotalDays",
                    caption: localizer("# Days"),
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.IsHalfDay == true) {
                            $(cellInfo).text("0.5");
                        }
                        else {
                            $(cellInfo).text(options.data.TotalDays);
                        }
                    },
                    allowGrouping: false
                },
                {
                    dataField: "RecommendByName",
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
                    allowgrouping: false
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
                    alignment: 'center',
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.Attachment !== null) {
                            $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download" style="margin-right:8px;"></i>').on("click", function () {
                                leaveApplication.download(options.data);
                            }).appendTo(cellInfo);
                        }
                        if (options.data.IsLeaveAppacceptByExec === true && options.data.ApprovedStatus ==1) {
                        $(cellInfo).append(
                            $("<a/>")
                                .attr("href", "javascript:void(0)")
                                .append('<i class="fas fa-check text-success" style="margin-right:8px;"></i>')
                                .on("click", function () {
                                    leavePostingList.popupLeaveApplication(options.data);
                                })
                        );

                        }
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            leavePostingList.delete(options.data);
                        }).appendTo(cellInfo);
                        // $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.EmployeeName}" onclick="leavePostingList.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
                      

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
                            return this._$element.attr("data-nav", "leave-posting")
                        }
                    }
                },
                    {

                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("leavePosting-list");
                            leavePostingList.print();
                        }
                    }
                );
            },
            //onExporting: function (e) {
            //    e.component.beginUpdate();
            //    e.component.columnOption('ID', 'visible', true);
            //    var workbook = new ExcelJS.Workbook();
            //    var worksheet = workbook.addWorksheet('Main sheet');
            //    var today = new Date();
            //    var name = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate() + '' + 'leavePostinglist.xlsx';
            //    DevExpress.excelExporter.exportDataGrid({
            //        component: e.component,
            //        worksheet: worksheet
            //    }).then(function () {
            //        workbook.xlsx.writeBuffer().then(function (buffer) {
            //            saveAs(new Blob([buffer], { type: 'application/octet-stream' }), name);
            //        });
            //    }).then(function () {
            //        e.component.columnOption('ID', 'visible', false);
            //        e.component.endUpdate();
            //    });

            //    e.cancel = true;
            //},
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Leave Posting') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    edit: function (ctx) {
        let data = common.find(leavePostingList.data, ctx.Id);
        data.Details = 2;//edited mode
        leavePosting.create(data);
    },

    details: function (ctx) {
        let data = common.find(leavePostingList.data, ctx.Id);
        data.Details = 3;//Only details mode
        leavePosting.create(data);

    },
    popupLeaveApplication: function (data) {
        
        if (!data || !data.Id) return;

        let icon = `<i class="fa fa-2x fa-sign-out-alt nav-icon text-primary m-2"></i>`;
        let badgeTxt = `<span class="text-primary">${localizer('Leave Application')}</span>`;
        let _popConfirm = $.confirm({
            closeIcon: true,
            type: 'dark',
            columnClass: 'col-md-6',
            title: false,
            content: function () {
                let html = `
            <div class="col-md-12">
                <div class="row col-md-12">
                    <div class="col-md-2">${icon}</div>
                    <div class="col-md-8">
                        <span>${badgeTxt}</span>
                    </div>
                </div>
                        
                <div class="ml-3 mb-3"><h5>
                <p>${data.EmployeeName} ले ${data.DateFrom} देखि ${data.DateTo} सम्म (${data.TotalDays}  ${data.LeaveTypeName} आवेदनको लागि अनुरोध गर्नुभएको छ।)</p>
                </h5></div>
                <div class="ml-3"><p>Remarks: ${data.Remarks}</p></div>
            `;

                if (data.Attachment) {
                    html += `
                <div class="ml-3">
                    <a href="${data.Attachment}" target="_blank" class="text-success mr-2">
                        <i class="nav-icon fa fa-file-download"> ${localizer("Download")}</i>
                    </a>
                </div>`;
                }

                html += `</div>`;
                return html;
            },
            buttons: {
                Accept: {
                    btnClass: 'btn-green',
                    text: localizer('Accepted'),
                    action: function () {
                        leavePostingList.Accept(data); 
                    }
                },
                Reject: {
                    btnClass: 'btn-red',
                    text: localizer('Rejected'),
                    action: function () {
                        leavePostingList.Reject(data); 
                    }
                },
                Close: {
                    btnClass: 'btn-secondary',
                    text: localizer('Close')
                }
            }
        });
    },
    Accept: function (data) {
        var _confirm = $.confirm({
            closeIcon: true,
            title: localizer('Accept Leave Application'),
            type: 'green',
            columnClass: 'col-md-6',
            content: function () {
                return `
                 <form class="form-leave-action">
                    <input type="hidden" name="Id" value="${data.Id}" />
                    <input type="hidden" name="Status" value="2" />
                    <div class="form-group">
                        <label>${localizer('Remarks')}</label>
                        <textarea class="form-control form-control-sm" name="Remarks" placeholder="${localizer('Optional')}"></textarea>
                    </div>
                    <div class="form-group form-footer float-right">
                        <button type="submit" class="btn btn-success btn-sm">${localizer('Confirm')}</button>
                           <button type="button" class="btn btn-secondary btn-sm">${localizer('Close')}</button>
                    </div>
                </form>
            `;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            //buttons: { Close: { text: localizer('Close'), btnClass: 'btn-secondary' } },
            onContentReady: function () {
                let frm = this.$content.find(".form-leave-action");
                common.validateForm(frm);
                frm.submitForm({
                    url: rootPath + 'hrm/leaveapplication/updatestatus',
                    onSuccess: function () {
                        _confirm.close();
                        leavePostingList.layout();
                        leavePostingList.get(leavePostingList.print);
                    }
                })

                //frm.on("submit", function (e) {
                //    e.preventDefault();
                //    $.post(rootPath + "hrm/home/saveapplicationrequest", frm.serialize(), function (res) {
                //        common.parseResponse(res, function () {
                //            $.alert(localizer("Leave application accepted successfully."));
                //            leavePostingList.layout();
                //            leavePostingList.get(leavePostingList.print);
                //        });
                //    });
                //});

            }
        });
    },

    Reject: function (data) {
        var _confirm = $.confirm({
            closeIcon: true,
            title: localizer('Reject Leave Application'),
            type: 'red',
            columnClass: 'col-md-6',
            content: function () {
                return `
                <form class="form-leave-action">
                    <input type="hidden" name="Id" value="${data.Id}" />
                    <input type="hidden" name="Status" value="3" />
                    <div class="form-group">
                        <label>${localizer('Remarks')}</label>
                        <textarea class="form-control form-control-sm" name="Remarks" required placeholder="${localizer('Remarks')}"></textarea>
                    </div>
                    <div class="form-group form-footer float-right">
                        <button type="submit" class="btn btn-danger btn-sm">${localizer('Confirm')}</button>
                         <button type="button" class="btn btn-secondary btn-sm">${localizer('Close')}</button>
                    </div>
                </form>
            `;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
           
            onContentReady: function () {
                let frm = this.$content.find(".form-leave-action");
                common.validateForm(frm);
                frm.submitForm({
                    url: rootPath + 'hrm/leaveapplication/updatestatus',
                    onSuccess: function () {
                        _confirm.close();
                        leavePostingList.layout();
                        leavePostingList.get(leavePostingList.print);

                    }
                })
                //frm.on("submit", function (e) {
                //    e.preventDefault();
                //    $.post(rootPath + "hrm/home/saveapplicationrequest", frm.serialize(), function (res) {
                //        common.parseResponse(res, function () {
                //            $.alert(localizer("Leave application rejected successfully."));
                //            leavePostingList.layout();
                //            leavePostingList.get(leavePostingList.print);
                //        });
                //    });
                //});

            }
        });
    },



   
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/leaveapplication/deleteleaveapplication/' + ctx.Id, ctx.EmployeeName,
            function () {
                leavePostingList.layout();
                leavePostingList.get(leavePostingList.print);
            });
    }
   
};

$(document).ready(function () {
    leavePostingList.init();
});