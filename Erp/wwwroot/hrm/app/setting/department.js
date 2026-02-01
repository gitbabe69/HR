var department = {
    data: [],
    allData:[],
    hdApp: false,
    init: function () {
        $(document).on('click', '[data-nav="department"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="department"]');
            common.setTitle(localizer("Department"));
            department.layout();
            globalSetting.get(function (data) {
                department.hdApp = data.IsHeadDepartmentApplicable;
                department.get(function () {
                    department.print();
                })
                
            })
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="department-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdepartment',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    department.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    getAll: function (onSuccess) {
        if (department.allData && department.allData.length > 0) {
            if (common.isFunction(onSuccess)) {
                onSuccess(department.allData);
            }
        } else {
            $.ajax({
                url: rootPath + 'hrm/setup/getdepartmentall',
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        department.allData = response;
                        if (common.isFunction(onSuccess)) {
                            onSuccess(response);
                        }
                    });
                }
            });
        }
    },

    getAccOffice: function (onSuccess, oId) {
        $.post(rootPath + 'hrm/setup/getdepartmentaccoffice', { oId: oId }, function (response) {
            common.parseResponse(response, function (response) {
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    print: function () {
        $('[data-list="department-list"]').dxTreeList({
            dataSource: department.data,
            keyExpr: "Id",
            parentIdExpr: "ParentId",
            autoExpandAll: true,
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
                visible:true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "department-list"
            },
            showRowLines: true,
            showBorders: true,  
            scrolling: {
                mode: "standard"
            },
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            department.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },  
                {
                    dataField: 'Alias',
                    caption: localizer('Alias')
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment:'left'
                },
                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    alignment: 'center',
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: 'auto',
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            department.delete(options.data);
                        }).appendTo(cellInfo);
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
                            department.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("department-list");
                            department.print();
                        }
                    });

            },
            paging: {
                enabled: true,
                pageSize: 10
            },
            pager: {
                showPageSizeSelector: true,
                allowedPageSizes: [10, 20, 30],
                showInfo: true,
                infoText: localizer('Page')+ " {0} of {1} ({2} " + localizer('Department') + ")",
                showNavigationButtons: true,
                visible: true
            }
        });
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: data ? localizer("Edit Department") : localizer("Create Department"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-department">
                                    <input type="hidden" name="Id" id="Id" data-val="true">`
                    if (department.hdApp) {
                        html += `
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Head Department")}" id="ParentId" name="ParentId">
                                            <option value="">-- ${localizer("Head Department")} --</option>
                                        </select>
                                    </div>
                        `
                    }
                    
                    html+=`
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                    <div class="form-group">
                                         <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" />
                                     </div>                                                                                                       
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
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
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-department');
                common.validateForm(frm);
                
                $('#Name', frm).focus();

                department.get(function (response) {
                    $('#ParentId').loadList({
                        source: response,
                        selectedValue: data ? data.ParentId : null,
                    });
                    if (response.length === 1) {
                        $("#ParentId option:eq(1)").attr("selected", "selected");
                    }
                });

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#ParentId').trigger('chosen:updated');
                    }, 100);
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: department.data.length > 0 ? Enumerable.from(department.data).max("$.DisplayOrder") + 1 : 1
                };
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postdepartment',
                    onSuccess: function (response) {
                        _confirm.close();
                        department.layout();
                        department.get(department.print);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(department.data, ctx.Id);
        department.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletedepartment/' + ctx.Id, ctx.Name,
            function () {
                department.layout();
                department.get(department.print);
            });
    }
    
};

$(document).ready(function () {
    department.init();
});