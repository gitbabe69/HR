var designation = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="designation"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="designation"]');
            common.setTitle(localizer("Designation"));
            //for showing the seat column we need to clear the localstorage
            localStorage.removeItem("designation-list");

            designation.layout();
            designation.get(function (response) {
                designation.print(response[0].DesignationDetail);
            });
            
        });
    },

    layout: function () {
        html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="designation-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdesignation',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    designation.data = response[0].DesignationDetail
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function (response) {
        designation.grid = $('[data-list="designation-list"]').dxDataGrid({
            dataSource: response,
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
                storageKey: "designation-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            designation.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'Alias',
                    caption: localizer('Alias'),
                    allowGrouping: false
                },
                {
                    dataField: 'LevelName',
                    caption: localizer('Level'),
                    action: 'Level'
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: "left",
                    allowGrouping: false
                },
                {
                    dataField: "Id",
                    caption: localizer("Action"),
                    alignment: "center",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            designation.delete(options.data);
                        }).appendTo(cellInfo);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        location: "after",
                        widget: "dxButton",
                        options: {
                            text: localizer("Add New"),
                            width: 136,
                            onClick: function (e) {
                                designation.create();
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("designation-list");
                            designation.get(function (response) {
                                designation.print(response[0].DesignationDetail);
                            });
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Designation') + ")",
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
            title: data ? localizer("Edit Designation") : localizer("Create Designation"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-designation">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" data-req="true" id="LevelId" name="LevelId"></select>
                                    </div>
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
                        </div>`;
                }
                return html;

            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer("Close"),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-designation');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $("#Name", frm).focus();

                level.get(function (response) {
                    $('#LevelId').loadList({
                        source: response,
                        selectedValue: data ? data.levelId : null,
                    });
                    if (response.length === 1) {
                        $("#LevelId option:eq(1)").attr("selected", "selected");
                    }
                });

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: designation.data != null && designation.data.length > 0 ? Enumerable.from(designation.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#LevelId').trigger('chosen:updated');
                    }, 100)
                }

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postdesignation',
                    onSuccess: function (response) {
                        _confirm.close();
                        designation.layout();
                        designation.get(function (response) {
                            designation.print(response[0].DesignationDetail);
                        });
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(designation.data, ctx.Id);
        designation.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletedesignation/' + ctx.Id, ctx.Name,
            function () {
                designation.layout();
                designation.get(function (response) {
                    designation.print(response[0].DesignationDetail);
                });
            });
    }
};
$(document).ready(function () {
    designation.init();
});