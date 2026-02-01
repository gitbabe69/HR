var employeeEducation = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-tab="employeeEducation"]', function (e) {
            e.preventDefault();
            employeeEducation.get(function () {
                employeeEducation.print();
            });
            
        });
    },

    educationFormLayout: function () {
        let html =
            `<div data-list="education-list"></div>`;
        return html;
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeeeducation',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeEducation.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        employeeEducation.grid = $('[data-list="education-list"]').dxDataGrid({
            dataSource: employeeEducation.data,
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
                    dataField: 'QualificationName',
                    caption: localizer('Qualification'),
                    cellTemplate: function (cellInfo, options) {
                        if (employeeBasicInfo.stsValue != 2) {
                            $(cellInfo).append(`<a href="javascript:;" data-id= "${options.data.Id}" onclick="employeeEducation.edit(this)" class="text-primary mr-2">${options.data.QualificationName}</a>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.QualificationName}`);
                        }
                    }
                },
                {
                    dataField: 'Facalty',
                    caption: localizer("Faculty")
                },
                {
                    dataField: 'Institution',
                    caption: localizer("Institution")
                },
                {
                    dataField: 'CountryName',
                    caption: localizer("Country")
                },
                {
                    dataField: 'CompletionYear',
                    caption: localizer("Completion Year")
                },
                {
                    dataField: 'DivisionName',
                    caption: localizer("Division")
                },
                {
                    visible: employeeBasicInfo.stsValue != 2 ? true : false,
                    dataField: "Id",
                    caption: "Action ",
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}"  data-name="${options.data.QualificationName}" onclick="employeeeducation.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                                employeeEducation.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("education-list");
                            employeeEducation.print();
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
            title: data ? localizer("Edit Education Detail") : localizer("Create Education Detail"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12" >
                            <div class="col-md-12" >
                                <form class="form-education">
                                    <input type="hidden" name="Id" id="Edu_Id" value="">
                                    <input type="hidden" name="EmployeeId" id="EmployeeId" value="${$('#Id').val()}">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Qualification")}" id="QualificationId" name="QualificationId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm text-left" data-label="${localizer("Faculty")}" id="Facalty" name="Facalty" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm text-left" data-label="${localizer("Institution")}" id="Institution" name="Institution" data-req="true" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Country")}" id="CountryId" name="CountryId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Completion Year")}" id="CompletionYear" name="CompletionYear" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Division")}" id="DivisionId" name="DivisionId" data-req="true">
                                        </select>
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
                let frm = _confirm.$content.find('.form-education');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                let nYear = dateMiti.getYear();

                qualification.get(function (response) {
                    $('#QualificationId').loadList({
                        source: response,
                        selectedValue: data ? data.QualificationId : null
                    });
                });

                commonCall.getCountry(function (response) {
                    $('#CountryId').loadList({
                        source: response,
                        selectedValue: data ? data.CountryId : null
                    });
                });

                common.getYearList('#CompletionYear', nYear, localizer('--- Select ---'));
                $('#CompletionYear').trigger('chosen:updated');


                commonCall.getDivision(function (response) {
                    $('#DivisionId').loadList({
                        source: response,
                        selectedValue: data ? data.DivisionId : null
                    });
                });

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#QualificationId').trigger('chosen:updated');
                        $('#CountryId').trigger('chosen:updated');
                        $('#CompletionYear').trigger('chosen:updated');
                        $('#DivisionId').trigger('chosen:updated');
                    }, 100);
                }

                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeeducation',
                    onSuccess: function (response) {
                        _confirm.close();
                        employeeEducation.educationFormLayout();
                        employeeEducation.get(employeeEducation.print);
                    }
                });

            }
        });
    },

    edit: function (ctx) {
        let data = common.find(employeeEducation.data, $(ctx).attr('data-id'));
        employeeEducation.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/deleteemployeeeducation/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                employeeEducation.get(function () {
                    employeeEducation.print();
                });
            });
    }
}
$(document).ready(function () {
    employeeEducation.init();
});