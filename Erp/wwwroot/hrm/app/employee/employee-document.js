var employeeDocument = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-tab="employeeDocument"]', function (e) {
            e.preventDefault();
            employeeDocument.create();
            employeeDocument.get();
            
        });

        $(document).on("change", '#File', (e) => {
            let name = $(e.target).val() || ' ';
            let str = name.split('\\');
            if (str.length > 0) {
                let strname = str[str.length - 1];
                var lastIndex = strname.lastIndexOf(".");
                //  var requiredName= strname.slice(0, lastIndex + 1);
                $('#Title').val(strname.split('.').slice(0, -1).join(''));
            }

        });
    },

    documentFormLayout: function () {
        let html = `<div class="row sub-module-container">`;
        if (employeeBasicInfo.stsValue != 2) {
            html += `   <div class="col-md-5" data-area="entry">
                            <form class="form-document" method="Post">
                                <input type="hidden" name="Id" id="D_Id" value="">
                                <input type="hidden" name="EmployeeId" id="D_EmployeeId" value="">
                                <input type="hidden" name="FileName" id="FileName" value="">
                                <div class="form-group">
                                    <input type="file" data-req="true" data-label="FileName" id="File" name="File" >
                                </div>
                                <div class="form-group">
                                    <input type="text" class="form-control form-control-sm" data-val="true" data-req="true" data-label="${localizer("Document Name")}" id="Title">
                                </div>
                                <div class="from-group form-footer">
                                    <button type="submit" class="btn btn-primary pull-right btn-sm " data-style="expand-right">${localizer("Submit")}</button>
                                </div>
                            </form>
                        </div>`;
        }
        html += `
                        <div class="col-md-7" data-list="document-list"></div>
                   </div>`;
        return html;
    },

    create: function () {
        $('.form-document').submitForm({
            url: rootPath + 'hrm/employee/postemployeedocument',
            method: 'post',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    employeeDocument.data = response;
                    common.resetForm($('.form-document'));
                    employeeDocument.get();
                });
            }
        });
    },

    get: function () {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeedocument',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeDocument.data = response;
                    employeeDocument.grid = $('[data-list="document-list"]').dxDataGrid({
                        dataSource: response,
                        allowColumnReordering: true,
                        allowColumnResizing: true,
                        columnAutoWidth: true,
                        columnChooser: {
                            enabled: employeeBasicInfo.stsValue != 2 ? true : false,
                            mode: "select"
                        },
                        showRowLines: true,
                        showBorders: true,
                        columns: [
                            {
                                dataField: 'Title',
                                caption: localizer('Title'),
                                cellTemplate: function (cellInfo, options) {
                                    if (employeeBasicInfo.stsValue != 2) {
                                        $(cellInfo).append(`<a href="javascript:;" data-id= "${options.data.Id}" onclick="employeeDocument.edit(this)" class="text-primary mr-2">${options.data.Title}</a>`);
                                    }
                                    else {
                                        $(cellInfo).append(`${options.data.Title}`);
                                    }
                                }
                            },
                            {
                                dataField: 'CreatedDate',
                                caption: localizer('Saved Date'),
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(`${dateMiti.getMiti(options.data.CreatedDate)}`)
                                }
                            },
                            {
                                dataField: "Id",
                                caption: localizer('Action'),
                                width: "auto",
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(`<a href="javascript:;" data-id= "${options.data.Id}" onclick="employeeDocument.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> Download</i></a>`);
                                    if (employeeBasicInfo.stsValue != 2) {
                                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.Title}" onclick="employeeDocument.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
                                    }
                                }
                            }
                        ]
                    }).dxDataGrid('instance');
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(employeeDocument.data, $(ctx).attr('data-id'));
        let frm = $('.form-document');
        common.populateData(frm, data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/deleteemployeedocument/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                let index = $(ctx).closest('tr').index();
                employeeDocument.data.splice(index, 1);
                employeeDocument.get();
                common.resetForm($('.form-document'));
            });
    },

    download: function (ctx) {
        var id = $(ctx).attr('data-id');
        var file = employeeDocument.data.find(x => x.Id == id);
        let filePath = getFilePath(file.FileName);
        filePath = getFinalfilePath(filePath);
        $(ctx).attr({ target: '_blank', href: filePath });
    }

}
$(document).ready(function () {
    employeeDocument.init();
});