var employeeLeave = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-tab="employeeLeave"]', function (e) {
            showLoader();
            e.preventDefault();
            if (permission.hasPermission('EmployeeManagement')) {
                employeeLeave.get();
                employeeLeave.create();
            }
            hideLoader();
            
        });
        $(document).on('change keyup', '.calc-opening,.calc-current', function () {
            let tr = $(this).closest('tr');
            let opening = $(tr).find('.calc-opening').val();
            let current = $(tr).find('.calc-current').val();
            let total = (parseInt(opening) + parseInt(current));
            $(tr).find('.calc-total').text(total);
        });
        
    },

    leaveFormLayout: function () {
        let html =
            `<div class="row">
                <form class="form-leave" style="width:100%;">
                    <input type="hidden" id="L_EmployeeId" />
                    <div data-list="leave-list"></div>`;
        if (employeeBasicInfo.stsValue != 2) {
            html += `<div class="form-group form-footer">
                        <button type="submit" class="btn btn-primary float-right">${localizer("Save")}</button>
                    </div>`;
        }
        html += `</form>
             </div>`;
        return html;
    },

    get: function () {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeeleave',
            data: { employeeId: $('#L_EmployeeId').val() },
            success: function (response) {

                //let res = JSON.parse(response.Response)
                //console.log("Employee Leave",res);

               

                common.parseResponse(response, function (response) {
                    employeeLeave.grid = $('[data-list="leave-list"]').dxDataGrid({
                        dataSource: response,
                        //keyExpr: 'Id',
                        keyExpr: 'LeaveTypeId',
                        showRowLines: true,
                        showBorders: true,
                        editing: {
                            mode: "cell",
                            allowUpdating: employeeBasicInfo.stsValue != 2 ? true : false,
                            selectTextOnEditStart: true,
                            startEditAction: "click"
                        },
                        columns: [
                            {
                                dataField: 'LeaveTypeId',
                                visible: false,
                                showInColumnChooser: false
                            },
                            {
                                dataField: 'LeaveType',
                                caption: localizer('Leave Category'),
                                allowEditing: false
                            },
                            {
                                dataField: 'Opening',
                                caption: localizer('Opening'),
                                dataType: "number",
                                width: '100px',
                                cellTemplate: function (c, opt) {
                                    let val = opt.value ? opt.value : 0;
                                    opt.data.Opening = val;
                                    c.append(val);
                                }
                            },
                            {
                                dataField: 'Current',
                                caption: localizer('Current'),
                                dataType: "number",
                                width: '100px',
                                cellTemplate: function (c, opt) {
                                    let val = opt.value ? opt.value : 0;
                                    opt.data.Current = val;
                                    c.append(val);
                                }
                            },
                            {
                                caption: '#',
                                dataType: "number",
                                width: '100px',
                                alignment: "center",
                                allowEditing: false,
                                calculateCellValue: function (rowData) {
                                    return (rowData.Opening || 0) + (rowData.Current || 0);
                                }
                                //cellTemplate: function (c, opt) {
                                //    c.append(opt.data.Current + opt.data.Opening);
                                //}
                            }
                        ],

                        onRowUpdated: function (e) {
                            employeeLeave.grid.refresh(true);
                        }
                    }).dxDataGrid("instance");
                })
            }
        });
    },

    create: function () {
        common.validateForm('.form-leave');
        $('.form-leave').submitForm({
            url: rootPath + 'hrm/employee/postemployeeleave',
            method: 'post',
            beforeSend: function (e, options) {
                options.frmData = { model: employeeLeave.grid.getDataSource()._store._array, employeeId: $('#L_EmployeeId').val() };
                options.isFormData = false;
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    //console.log(response);
                    employeeLeave.get();
                    $('.ladda-spinner').hide();
                });
            }
        });
    }

}
$(document).ready(function () {
    employeeLeave.init();
});