var employeeOfficeAddition = {
    data: [],
    disableBefore: null,
    init: function () {
        $(document).on('click', '[data-tab = "employeeOfficeAddition"]', function (e) {
            showLoader();
            e.preventDefault();
            employeeOfficeAddition.get(function () {
                employeeOfficeAddition.print();
                hideLoader();
            });
        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/GetEmployeeOfficeAddition',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (res) {
                    employeeOfficeAddition.data = res;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(res);
                    }
                });
            }
        });
    },
    layout: function () {
        return '<div data-list="employee-office-addition-list"></div>';
    },
    print: function () {
        employeeOfficeAddition.grid = $('[data-list="employee-office-addition-list"]').dxDataGrid({
            dataSource: employeeOfficeAddition.data,

            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'OfficeName',
                    caption: localizer('Office'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.OfficeName).on("click", function () {
                            employeeOfficeAddition.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'DepartmentName',
                    caption: localizer('Department'),
                },
                {
                    dataField: 'ServiceName',
                    caption: localizer('Service Type'),
                },
                {
                    dataField: 'LevelName',
                    caption: localizer('Level'),
                },
                {
                    dataField: 'DesignationName',
                    caption: localizer('Designation'),
                },
                {
                    dataField: 'DecisionDate',
                    caption: localizer('Decision Miti'),
                },
                {
                    dataField: 'ServiceDate',
                    caption: localizer('Service Miti')
                },
                {
                    dataField: 'Id',
                    caption: localizer("Action"),
                    alignment: 'center',
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a/>").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            employeeOfficeAddition.delete(options.data);
                        }).appendTo(cellInfo);
                    }
                }
            ],
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    visible: employeeOfficeAddition.new,
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            employeeOfficeAddition.create();
                        }
                    }
                });
            }
        }).dxDataGrid('instance');
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: data ? localizer('Edit Employee Office Addition') : localizer('Create Employee Office Addition'),
            content: function () {
                let date = new Date();
                let currentdate = date.setDate(date.getDate());
                let currentMiti = dateMiti.getMiti(currentdate).split('-');
                let disableAfter = currentMiti[0].trim() + '-' + currentMiti[1].trim() + '-' + currentMiti[2].trim();
                let html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-employee-office-addition">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <input type="hidden" name="EmployeeId" id="EmployeeId" data-val="true">
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${disableAfter}">
                                    </div>
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true" data-disable-after="${disableAfter}">
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" data-req="true" name="OfficeId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" data-req="true" name="DepartmentId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId" data-req="true" name="ServiceTypeId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId" data-req="true" name="LevelId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId" data-req="true" name="DesignationId">
                                            <option value="">${localizer("-- Select level first --")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
`;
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
                let frm = _confirm.$content.find('.form-employee-office-addition');
                common.validateForm(frm);

                $('#EmployeeId').val($('#Id').val());
                office.get(function (response) {
                    $('.form-employee-office-addition #OfficeId').loadList({
                        source: response.OfficeDetail,
                        selectedValue: data ? data.OfficeId : null
                    });
                });

                department.get(function (response) {
                    $('.form-employee-office-addition #DepartmentId').loadTreeList({
                        source: response,
                        selectedValue: data ? data.DepartmentId : null
                    });
                });

                serviceType.get(function (response) {
                    $('.form-employee-office-addition #ServiceTypeId').loadList({
                        source: response[0].ServiceTypeDetail,
                        selectedValue: data ? data.ServiceTypeId : employeeOffice.data.ServiceTypeId
                    });
                });

                level.get(function (response) {
                    $('.form-employee-office-addition #LevelId').loadList({
                        source: response,
                        selectedValue: data ? data.LevelId : employeeOffice.data.LevelId
                    });
                    $('.form-employee-office-addition #LevelId').trigger('change');
                });

                $('.form-employee-office-addition #LevelId').on('change', function () {
                    var levelId = $('.form-employee-office-addition #LevelId').val();
                    designation.get(function (dgdata) {
                        $('.form-employee-office-addition #DesignationId').loadList({
                            source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                            selectedValue: data ? data.DesignationId : employeeOffice.data.DesignationId
                        });
                    });
                });

                // remaining
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100);
                }

                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeofficeaddition',
                    onSuccess: function (response) {
                        _confirm.close();
                        employeeOfficeAddition.get(employeeOfficeAddition.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(employeeOfficeAddition.data, ctx.Id);
        employeeOfficeAddition.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/DeleteEmployeeOfficeAddition/' + ctx.Id,"this item",
            function () {
                employeeOfficeAddition.get(employeeOfficeAddition.print);
            });
    }
}

$(document).ready(function () {
    employeeOfficeAddition.init();
});