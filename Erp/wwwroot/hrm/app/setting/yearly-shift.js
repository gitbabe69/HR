var yearlyShift = {
    data: [],
    grid: null,
    disableBefore: null,
    disableAfter: null,
    init: function () {
        $(document).on('click', '[data-nav="yearly-shift"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="yearly-shift"]');
            common.setTitle(localizer('Yearly Shift'));
            yearlyShift.layout();
            yearlyShift.get(yearlyShift.print);
            
        });
    },
    layout: function () {
        let html = `
                    <div class="row sub-module-container">
                        <div class="col-md-12">
                            <div class="card-body">
                                <div data-list="yearlyshift-list"></div>
                            </div>
                        </div>
                    </div>
                    `;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getyearlyshift',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    yearlyShift.data = response;
                    yearlyShift.data.forEach(function (val) {
                        val.Start = dateMiti.getMiti(val.Start);
                        val.End = dateMiti.getMiti(val.End);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        yearlyShift.grid = $('[data-list="yearlyshift-list"]').dxDataGrid({
            dataSource: yearlyShift.data,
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
                placeholder: localizer("Yearly Shift Search..."),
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
                dataField: 'FiscalYearName',
                caption: localizer('Fiscal Year'),
                allowGrouping: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.FiscalYearName).on("click", function () {
                        yearlyShift.edit(options.data);
                    }).appendTo(cellInfo);
                }
            },

            {
                dataField: 'ShiftName',
                caption: localizer('Shift')              
            },
            {
                dataField: 'Start',
                caption: localizer('Start Miti'),
                filterOperations: ["=", ">", "<"],
                allowGrouping: false
            },
            {
                dataField: 'End',
                caption: localizer('End Miti'),
                filterOperations: ["=", ">", "<"],
                allowGrouping: false
            },
            {
                dataField: "Id",
                caption: localizer("Action"),
                alignment: 'center',
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                width: "auto",
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                        yearlyShift.delete(options.data);
                    }).appendTo(cellInfo);
                    //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Name}" onclick="yearlyShift.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                            yearlyShift.create();
                        }
                    }
                },
                {
                    locateInMenu: 'always',
                    text: localizer('Reset Layout'),
                    onClick: function () {
                        localStorage.removeItem("yearlyshift-list");
                        yearlyShift.print();
                    }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizea: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Yearly Shift') + ")",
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
            title: data ? localizer("Edit Yearly Shift") : localizer("Create Yearly Shift"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-yearlyshift">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-req="true" data-label="${localizer('Fiscal Year')}" name="FiscalYearId" id="FiscalYearId"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer('Date From')}" data-req="true" class="form-control mask-np-date" name="Start" id="Start"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer('Date To')}" data-req="true" class="form-control mask-np-date" name="End" id="End" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-req="true" data-label="${localizer('Shift')}" name="ShiftId" id="ShiftId"></select>
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer('Save')}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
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
                    text: 'Close',
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                let frm = _confirm.$content.find('.form-yearlyshift');
                common.validateForm(frm);

                $(".chosen-select").chosen({ width: "100%" });

                $('#FiscalYearId', frm).focus();

                shift.get(function (response) {
                    $("#ShiftId").loadList({
                        source: response,
                    });
                    if (response.length === 1) {
                        $("#ShiftId option:eq(1)").attr("selected", "selected");
                    }
                });

                fiscalyear.get(function (response) {
                    $("#FiscalYearId").loadList({
                        source: response,
                    });
                    if (response.length === 1) {
                        $("#FiscalYearId option:eq(1)").attr("selected", "selected");
                    }
                });
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-yearlyshift');
                common.validateForm(frm);
                
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#FiscalYearId').trigger('chosen:updated');
                        $('#ShiftId').trigger('chosen:updated');
                    }, 100)
                }

                let dfDB = dashboard.actFyDB.split("-");
                yearlyShift.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                yearlyShift.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#Start").attr('data-disable-before', yearlyShift.disableBefore);
                $("#Start").attr('data-disable-after', yearlyShift.disableAfter);
                $("#End").attr('data-disable-before', yearlyShift.disableBefore);
                $("#End").attr('data-disable-after', yearlyShift.disableAfter);
                common.initNpDateMask();


                frm.submitForm({
                    url: rootPath + 'hrm/setup/postyearlyshift',
                    onSuccess: function (response) {
                        _confirm.close();
                        yearlyShift.layout();
                        yearlyShift.get(yearlyShift.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(yearlyShift.data, ctx.Id);
        yearlyShift.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteyearlyshift/' + ctx.Id, ctx.FiscalYearName,
            function () {
                yearlyShift.layout();
                yearlyShift.get(yearlyShift.print);
            });
    },

    //checkOverlap: function (input) {
    //    if (!input.Start || !input.End || !input.FiscalYearId) return false;

    //    let newStart = new Date(dateMiti.getDateFromMiti(input.Start));
    //    let newEnd = new Date(dateMiti.getDateFromMiti(input.End));

    //    let editingId = input.Id ? parseInt(input.Id) : 0;

    //    return yearlyShift.data.some(function (item) {
    //        if (item.FiscalYearId != input.FiscalYearId) return false;

    //        if (editingId && item.Id == editingId) return false;

    //        let existingStart = new Date(item.Start);
    //        let existingEnd = new Date(item.End);

    //        return newStart <= existingEnd && newEnd >= existingStart;
    //    });
    //}

};
$(document).ready(function () {
    yearlyShift.init();
});