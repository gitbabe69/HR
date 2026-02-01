var darbandi = {
    data: [],
    EmpCountdata: [],
    serviceTypeData:[],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="darbandi-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="darbandi-list"]');
            common.setTitle(localizer("Darbandi"));
            darbandi.layout();
            darbandi.get(() => {
                serviceType.get((res) => {
                    darbandi.serviceTypeData = res[0].ServiceTypeDetail;
                    darbandi.getEmpCount(() => {
                        ListTodict(darbandi.EmpCountdata)
                        darbandi.print2();
                        $('#btnPrint').bindPrintElementEvent();
                    });
                })
            });
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="darbandi-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    getEmpCount: function (onSuccess) {
        $.get(rootPath + 'hrm/setting/GetEmployeeOfficeForOrganizationStructureTable', function (response) {
            common.parseResponse(response, function (response) {
                darbandi.EmpCountdata = response;
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setting/getorganizationstructure',
            success: function (response) {
                common.parseResponse(response, function (res) {
                    darbandi.data = res;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(res);
                    }
                });
            }
        });
    },

    print: function () {
        officeExpense.grid = $('[data-list="darbandi-list"]').dxDataGrid({
            dataSource: darbandi.data,
            allowColumnResizing: true,
            columnAutoWidth: true,
            showRowLines: true,
            showBorders: true,
            export: {
                enabled: true,
                fileName: new Date().toISOString().slice(0, 10) + ' ' + 'Darbandi'
            },
            columns: [
                {
                    dataField: 'DesignationName',
                    caption: localizer('Designation'),
                },
                {
                    dataField: 'LevelName',
                    caption: localizer('Level')
                },
                {
                    dataField: 'DarbandiServiceName',
                    caption: localizer('Service')
                },
                {
                    dataField: 'DarbandiGroupName',
                    caption: localizer('Group')
                },
                {
                    dataField: 'PostCount',
                    caption: localizer('Darbandi')
                },
                ...darbandi.serviceTypeData.map(item => ({
                    dataField: 'Id',
                    caption: localizer(item.Name),
                    cellTemplate: function (cellInfo, options) {
                        let key = [
                            options.data.LevelId || 0,
                            options.data.DesignationId || 0,
                            options.data.DarbandiGroupId || 0,
                            options.data.DarbandiServiceId || 0,
                            item.Id // serviceTypeId
                        ];
                        $("<div />").text(EmpOffDict[JSON.stringify(key)]||0).appendTo(cellInfo);
                    }
                })),

                {
                    dataField: 'Id',
                    caption: localizer('Total'),
                    cellTemplate: function (cellInfo, options) {
                        let key = [
                            options.data.LevelId || 0,
                            options.data.DesignationId || 0,
                            options.data.DarbandiGroupId || 0,
                            options.data.DarbandiServiceId || 0,
                        ];
                        $("<div />").text(SumDict[JSON.stringify(key)] || 0).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'Id',
                    caption: localizer('Remaining'),
                    cellTemplate: function (cellInfo, options) {
                        let key = [
                            options.data.LevelId || 0,
                            options.data.DesignationId || 0,
                            options.data.DarbandiGroupId || 0,
                            options.data.DarbandiServiceId || 0,
                        ];
                        $("<div />").text(options.data.PostCount - (SumDict[JSON.stringify(key)] || 0)).appendTo(cellInfo);
                    }
                }
            ],
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer("Darbandi") + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    print2: function () {
        let printBtn = `<button type="button" data-print-element="#divprint" data-report-title="${localizer("Darbandi Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>`
        let table = `
<div id="darbandiPrint">
    <table class="table table-sm table-hover table-striped table-bordered">
        <thead class="text-black theadlist">
            <tr>
                <th rowspan="2">${localizer('S.N.')}</th>
                <th rowspan="2">${localizer('Designation')}</th>
                <th rowspan="2">${localizer('Level')}</th>
                <th rowspan="2">${localizer('Service')}</th>
                <th rowspan="2">${localizer('Group')}</th>
                <th rowspan="2">${localizer('Darbandi')}</th>
                <th colspan="${darbandi.serviceTypeData.length + 1}" center="">${localizer('Employee')}</th>
                <th rowspan="2">${localizer('Remaining')}</th>
            </tr>
            <tr>
                ${darbandi.serviceTypeData.map(item => `<th>${item.Name}</th>`).join('')}
                <th>${localizer('Total')}</th>
            </tr>
        </thead>
        <tbody>
                ${darbandi.data.map((item, i) => `<tr>
                    <td nowrap="true">${i + 1}</td>
                    <td nowrap="true">${item.DesignationName}</td>
                    <td nowrap="true">${item.LevelName}</td>
                    <td nowrap="true">${item.DarbandiServiceName}</td>
                    <td nowrap="true">${item.DarbandiGroupName}</td>
                    <td nowrap="true">${item.PostCount}</td>
                    ${darbandi.serviceTypeData.map(item2 => `<td>${EmpOffDict[JSON.stringify([item.LevelId, item.DesignationId, item.DarbandiGroupId, item.DarbandiServiceId, item2.Id])] || 0}</td>`).join('')}
                    <td nowrap="true">${SumDict[JSON.stringify([item.LevelId, item.DesignationId, item.DarbandiGroupId, item.DarbandiServiceId])] || 0}</td>
                    <td nowrap="true">${item.PostCount - (SumDict[JSON.stringify([item.LevelId, item.DesignationId, item.DarbandiGroupId, item.DarbandiServiceId])] || 0)}</td>
                </tr>`).join('') }    
 
        </tbody>
    </table>
</div>
        `;
        $('[data-list="darbandi-list"]').html(printBtn+printHeader(table));
    }
}

$(document).ready(function () {
    darbandi.init();
});
function ListTodict(ls) {
    EmpOffDict = {};
    SumDict = {};
    for (let item of ls) {
        EmpOffDict[item.key] = item.value;
        let aggK = JSON.parse(item.key);
        aggK.pop()
        let key = JSON.stringify(aggK);
        SumDict[key] = (SumDict[key] || 0) + item.value;
    }
}
var EmpOffDict = {};  
var SumDict = {};

const printHeader = (content) => {
    return `
    <div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white text-center" style="border:0">
                                                    <img src="/common/images/gov-logo.jpg" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle">सिम्ता गाउँपालिकाको कार्यालय</h4>
                                                    <h4 id="reportSub1">गाउँपालिकाको कार्यालय</h4>
                                                    <h5 id="reportSub2">सुर्खेत</h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>

                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                   ${content}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
    `
}