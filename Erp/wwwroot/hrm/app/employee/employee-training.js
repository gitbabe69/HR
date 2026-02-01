var employeeTraining = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-tab="employeeTraining"]', function (e) {
            e.preventDefault();
            employeeTraining.get(function () {
                employeeTraining.print();
            });
            
        });
    },

    trainingFormLayout: function () {
        let html =
            `<div data-list="training-list"></div>`;
        return html;
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeetraining',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeTraining.data = response;
                    employeeTraining.data.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        employeeTraining.grid = $('[data-list="training-list"]').dxDataGrid({
            dataSource: employeeTraining.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            //keyExpr: "Id",
            //groupPanel: {
            //    visible: true
            //},
            columnChooser: {
                enabled: employeeBasicInfo.stsValue != 2 ? true : false,
                mode: "select"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        if (employeeBasicInfo.stsValue != 2) {
                            $(cellInfo).append(`<a href="javascript:;" data-id= "${options.data.Id}" onclick="employeeTraining.edit(this)" class="text-primary mr-2">${options.data.Name}</a>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.Name}`);
                        }
                    }
                },
                {
                    dataField: 'Type',
                    caption: localizer('Type')
                },
                {
                    dataField: 'DateFrom',
                    caption: localizer('DateFrom')
                },
                {
                    dataField: 'DateTo',
                    caption: localizer('DateTo')
                },
                {
                    dataField: 'Description',
                    caption: localizer('Description')
                },
                {
                    dataField: 'Remarks',
                    caption: localizer('Remarks')
                },
                {
                    visible: employeeBasicInfo.stsValue != 2 ? true : false,
                    dataField: "Id",
                    caption: "Action ",
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Name}" onclick="employeeTraining.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        visible: employeeBasicInfo.stsValue != 2 ? true : false,
                        location: "after",
                        widget: "dxButton",
                        options: {
                            text: localizer("Add New"),
                            width: 136,
                            onClick: function (e) {
                                employeeTraining.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("training-list");
                            employeeTraining.print();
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
            title: data ? localizer("Edit Training Detail") : localizer("Create Training Detail"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12" >
                            <div class="col-md-12" >
                                <form class="form-training">
                                    <input type="hidden" name="Id" id="Tra_Id" value="">
                                    <input type="hidden" name="EmployeeId" id="EmployeeId" value="${$('#Id').val()}">
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm text-left" data-label="${localizer("Name")}" id="Name" name="Name" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Type")}" id="Type" name="Type" data-req="true">
                                            <option value="Training">Training</option>
                                            <option value="Seminar">Seminar</option>
                                        </select>
                                    </div>
                                    
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("From Miti")}" id="FromMiti" name="DateFrom" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("To Miti")}" id="ToMiti" name="DateTo" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                         <textarea class="form-control form-control-sm" data-label="${localizer("Description")}" id="Description" name="Description"></textarea>
                                    </div>
                                    <div class="form-group">
                                         <input type="text" class="form-control form-control-sm text-left" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks"/>
                                    </div>
                                    <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`
                } return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: 'Close',
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-training');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#Type').trigger('chosen:updated');
                    }, 100);
                }

                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeetraining',
                    onSuccess: function (response) {
                        _confirm.close();
                        employeeTraining.trainingFormLayout();
                        employeeTraining.get(employeeTraining.print);
                    }
                });

            }
        });
    },

    edit: function (ctx) {
        let data = common.find(employeeTraining.data, $(ctx).attr('data-id'));
        employeeTraining.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/deleteemployeetraining/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                employeeTraining.get(function () {
                    employeeTraining.print();
                });
            });
    }
}
$(document).ready(function () {
    employeeTraining.init();
});