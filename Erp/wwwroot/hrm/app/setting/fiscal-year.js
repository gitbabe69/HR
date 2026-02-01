var fiscalyear = {
    data: [],
    dataPrevYear: [],
    grid: null,
    disableBefore: null,
    disableAfter: null,
    new: false,
    init: function () {
        $(document).on('click', '[data-nav="fiscalyear"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="fiscalyear"]');
            common.setTitle(localizer("Fiscal Year"));
            fiscalyear.layout();
            fiscalyear.get(function () {
                fiscalyear.print();
            });

        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="fiscalyear-list" id="refresh-data"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getfiscalyear',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    fiscalyear.data = response;
                    fiscalyear.data.forEach(function (val) {
                        if (val.IsActive === true) {
                            let currentDate = (new Date()).toString('yyyy-MM-dd');
                            let yearEnd = val.End;
                            let currentSplit = currentDate.split("-");
                            let endSplit = yearEnd.split("-");
                            let cValue = currentSplit[0].trim() + currentSplit[1].trim() + currentSplit[2].trim();
                            let eValue = endSplit[0].trim() + endSplit[1].trim() + endSplit[2].trim();
                            if (cValue >= eValue) {
                                fiscalyear.new = true;
                            }
                        }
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
        fiscalyear.grid = $('[data-list="fiscalyear-list"]').dxDataGrid({
            dataSource: fiscalyear.data,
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
                storageKey: "fiscalyear-list"
            },
            showRowLines: true,
            showBorders: true,
            onRowPrepared: function (info) {
                if (info.rowType === "data") {
                    if (info.data.IsActive === true) {
                        info.rowElement.addClass("table-success");
                    }
                }
            },
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer("Name"),
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="fiscalyear.edit(this)" class="text-primary mr-2">${options.data.Name}</a>`);
                    }
                },
                {
                    dataField: 'Start',
                    caption: localizer('Start Miti'),
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: 'End',
                    caption: localizer('End Miti'),
                    filterOperations: ["=", ">", "<"]
                },
                {
                    
                    dataField: "IsActive",
                    caption: localizer("Status"),
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Active"),
                                value: 1
                            },
                            {
                                text: localizer("Inactive"),
                                value: 0
                            }
                        ]
                    },
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.IsActive === true) {
                            $(cellInfo).append(`<span style = "color: #34A853">${localizer('Active')}</span>`);
                        }
                        else {
                            $(cellInfo).append(`<span style = "color:#EA4335">${localizer('Inactive')}</span>`);
                        }
                    }

                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    visible: fiscalyear.new,
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            fiscalyear.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("fiscalyear-list");
                            fiscalyear.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Fiscal Year') + ")",
                showInfo: true,
                showNatigationButtons: true,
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
            title: data ? localizer("Edit Fiscal year") : localizer("Create Fiscal Year"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-fiscalyear">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" class="form-control" data-label="${localizer("Name")}" data-req="true" id="Name" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Start Miti")}" data-req="true" id="Start" data-change="fiscalyear.onDateChange()"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("End Miti")}" data-req="true" id="End" />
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
                    text: 'Close',
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-fiscalyear');
                common.validateForm(frm);               
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {                        
                        common.populateData(frm, data);
                        fiscalyear.onDateChange();

                    }, 100);
                    
                }
                frm.submitForm({                    
                    url: rootPath + 'hrm/setup/postfiscalyear',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function () {
                            _confirm.close();
                            fiscalyear.layout();
                            fiscalyear.get(function () {
                                fiscalyear.print();
                            });
                        });
                    }
                });
            }
        });
    },
    onDateChange: function () {
        var fromdate = $("#Start").val();
        var toDate = $("#End").val();
        if (toDate === null) {
            $("#End").val(fromdate);
        }
        var datefrom = fromdate.split("-");
        fiscalyear.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        $("#End").attr('data-disable-before', fiscalyear.disableBefore);
        common.initNpDateMask();
    },

    edit: function (ctx) {
        let data = common.find(fiscalyear.data, $(ctx).attr('data-id'));        
        fiscalyear.create(data);         
    },

};
$(document).ready(function () {
    fiscalyear.init();    
});
