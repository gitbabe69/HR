var employeeFamily = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-tab="employeeFamily"]', function (e) {
            e.preventDefault();
            employeeFamily.get(employeeFamily.print);
            
        });
    },

    familyFormLayout: function () {
        let html =
            `<div data-list="family-list"></div>`;
        return html;
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeefamily',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeFamily.data = response;
                    employeeFamily.data.forEach(function (val) {
                        val.Dob = dateMiti.getMiti(val.Dob);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        employeeFamily.grid = $('[data-list="family-list"]').dxDataGrid({
            dataSource: employeeFamily.data,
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
                            $(cellInfo).append(`<a href="javascript:;" data-id= "${options.data.Id}" onclick="employeeFamily.edit(this)" class="text-primary mr-2">${options.data.Name}</a>`);
                        }
                        else {
                            $(cellInfo).append(`${options.data.Name}`);
                        }
                    }
                },
                {
                    dataField: 'Sex',
                    caption: localizer('Sex'),
                    cellTemplate: function (cellInfo, options) {
                        cellInfo.text(localizer(options.data.Sex));
                    }
                },
                {
                    dataField: 'RelationName',
                    caption: localizer('RelationName')
                },
                {
                    dataField: 'Dob',
                    caption: localizer('Dob')
                },
                {
                    dataField: 'QualificationName',
                    caption: localizer('Qualification')
                },
                {
                    dataField: 'ContactNo',
                    caption: localizer('Contact Number')
                },
                {
                    dataField: 'OtherDetail',
                    caption: localizer('Other Details')
                },
                
                {
                    visible: employeeBasicInfo.stsValue != 2 ? true : false,
                    dataField: "Id",
                    caption: "Action ",
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Name}" onclick="employeeFamily.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                                employeeFamily.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("family-list");
                            employeeFamily.print();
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
            title: data ? localizer("Edit Family Detail") : localizer("Create Family Detail"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12" >
                            <div class="col-md-12" >
                                <form class="form-family">
                                    <input type="hidden" name="Id" id="F_Id" value="">
                                    <input type="hidden" name="EmployeeId" id="EmployeeId" value="${$('#Id').val()}">
                                    <div class="form-group">
                                       <input type="text" class="form-control form-control-sm" data-label="${localizer("Name")}" id="Name" name="Name" data-req="true">
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Sex")}" id="Sex" data-req="true">
                                            <option value="">${localizer("-- Select --")}</option>
                                            <option value="Female">${localizer("Female")}</option>
                                            <option value="Male">${localizer("Male")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Relation")}" id="RelationId" data-req="true"></select>
                                    </div>
                                    
                                    <div class="form-group">
                                      <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Date Of Birth")}" id="Dob">                                 
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Qualification")}" id="QualificationId"></select>
                                    </div>
                                    <div class="form-group">
                                       <input class="form-control form-control-sm" data-label="${localizer("Contact Number")}" id="ContactNo" name="ContactNo" type="text">
                                    </div>
                                    <div class="form-group">
                                      <label class="checkbox checkbox-success">
                                                <input type="checkbox" id="IsEmergency" name="IsEmergency" value="true"/>
                                                <span>${localizer("Emergency Contact")}</span><span class="checkmark">
                                                </span>
                                            </label>                               
                                    </div>
                                    <div class="form-group">
                                         <input type="text" class="form-control form-control-sm text-left" data-label="${localizer("Other Details")}" id="OtherDetail" />
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                } return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-family');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $('#Name', frm).focus();
                function setInputFilter(textbox, inputFilter) {
                    ["input", "keydown", "keyup", "mousedown", "mouseup", "select", "contextmenu", "drop"].forEach(function (event) {
                        textbox.addEventListener(event, function () {
                            if (inputFilter(this.value)) {
                                this.oldValue = this.value;
                                this.oldSelectionStart = this.selectionStart;
                                this.oldSelectionEnd = this.selectionEnd;
                            } else if (this.hasOwnProperty("oldValue")) {
                                this.value = this.oldValue;
                                this.setSelectionRange(this.oldSelectionStart, this.oldSelectionEnd);
                            } else {
                                this.value = "";
                            }
                        });
                    });
                }
                setInputFilter(document.getElementById("ContactNo"), function (value) {
                    return /^\d*$/.test(value) && (value === "" || parseInt(value) <= 9999999999);
                });

                relation.get(function (response) {
                    $('#RelationId').loadList({
                        source: response,
                        selectedValue: data ? data.RelationId : null
                    });
                });

                qualification.get(function (response) {
                    $('#QualificationId').loadList({
                        source: response,
                        selectedValue: data ? data.QualificationId : null
                    });
                });

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#Sex').trigger('chosen:updated');
                        $('#RelationId').trigger('chosen:updated');
                        $('#QualificationId').trigger('chosen:updated');
                    }, 100);
                }

                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeefamily',
                    onSuccess: function (response) {
                        _confirm.close();
                        employeeFamily.familyFormLayout();
                        employeeFamily.get(employeeFamily.print);
                    }
                });

            }
        });
    },

    edit: function (ctx) {
        let data = common.find(employeeFamily.data, $(ctx).attr('data-id'));
        employeeFamily.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/deleteemployeefamily/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                let index = $(ctx).closest('tr').index();
                employeeFamily.data.splice(index, 1);
                employeeFamily.get();
                common.resetForm($('.form-family'));
            });
    }
}
$(document).ready(function () {
    employeeFamily.init();
});