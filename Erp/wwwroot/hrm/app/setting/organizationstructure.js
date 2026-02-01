var orgstructure = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="orgstructure-list"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="orgstructure-list"]');
            common.setTitle(localizer("Organization Structure"));
            orgstructure.layout();
            level.get(function () {
                designation.get(function () {
                    darbandiservice.get(function () {
                        darbandigroup.get(function () {
                                orgstructure.print();
                        })
                    });
                });
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container"> 
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="orgStructure-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    print: function (response) {
        const gridDataSource = new DevExpress.data.DataSource({
            load: function () {
                const d = $.Deferred();
                $.ajax({
                    url: rootPath + 'hrm/setting/getorganizationstructure',
                    success: function (data) {
                        common.parseResponse(data, function (response) {
                            d.resolve(response);
                        })
                    },
                    error: function () {
                        d.reject("Error on loading data");
                    }
                });
                return d.promise();
            },
            insert: function (values) {
                const d = $.Deferred();
                $.ajax({
                    method: "post",
                    url: rootPath + "hrm/setting/postorganizationstructure",
                    data: values,
                    success: function (response) {
                        if (response.HasError) {
                            d.reject(response.Message);
                        }
                        else
                            d.resolve(response);
                    },
                    error: function () {
                        d.reject("Error on saving data");
                    }
                });
                return d.promise();
            },
            update: function (key, values) {
                const data = { ...key, ...values };
                const d = $.Deferred();
                $.ajax({
                    url: rootPath + "hrm/setting/postorganizationstructure",
                    data: data,
                    method: "POST",
                    success: function (response) {
                        if (response.HasError) {
                            d.reject(response.Message);
                        }
                        else
                            d.resolve(response);
                    },
                    error: function () {
                        d.reject("Error on saving data");
                    }
                });
                return d.promise();
            },
            remove: function (data) {
                const d = $.Deferred();
                $.ajax({
                    url: rootPath + "hrm/setting/deleteorganizationstructure/" + data.Id,
                    success: function (response) {
                        if (response.HasError) {
                            d.reject(response.Message);
                        }
                        else
                            d.resolve(response);
                    },
                    error: function () {
                        d.reject("Error on deleting data");
                    }
                });
                return d.promise();
            }
        });
        $('[data-list="orgStructure-list"]').dxDataGrid({
            dataSource: gridDataSource,
            //keyExpr: 'Id',
            showBorders: true,
            searchPanel: {
                visible: true,
                width: 300,
                placeholder: localizer("Search..."),
                highlightSearchText: true
            },
            headerFilter: {
                visible: true,
                allowSearch: true,
                searchTimeout: 1
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "orgStr-list"
            },
            paging: {
                enabled: false
             },
            editing: {
                mode: "row",
                allowUpdating: true,
                allowDeleting: true,
                allowAdding: true,
                //texts: {
                //    editRow: localizer('Edit'),
                //    deleteRow: localizer('Delete'),
                //    saveRowChanges: localizer('Save'),
                //    cancelRowChanges: localizer('Cancel')
                //}
            },
            columns: [
                {
                    dataField: "LevelId",
                    caption: localizer("Level"),
                    lookup: {
                        dataSource: function (options) {
                            return { store: level.data }
                        },
                        valueExpr: "Id",
                        displayExpr: "Name"
                    },
                    validationRules: [
                        {type:"required"}
                    ],
                    setCellValue(r, v) {
                        r.LevelId = v;
                        r.DesignationId = null;
                    }
                },
                {
                    dataField: "DesignationId",
                    caption: localizer("Designation"),
                    lookup: {
                        dataSource: function (options) {
                            return {
                                store: designation.data,
                                filter:options.data ?["LevelId", "=", options.data.LevelId] : null
                            }
                        },
                        valueExpr: "Id",
                        displayExpr: "Name"
                    },
                    validationRules: [
                        { type: "required" }
                    ]
                },
                {
                    dataField: "DarbandiServiceId",
                    caption: localizer("Service"),
                    lookup: {
                        dataSource: function (options) {
                            return { store: darbandiservice.data }
                        },
                        valueExpr: "Id",
                        displayExpr: "Name"
                    },
                    setCellValue(r, v) {
                        r.DarbandiServiceId = v;
                        r.DarbandiGroupId = null;
                    }
                },
                {
                    dataField: "DarbandiGroupId",
                    caption: localizer("Group"),
                    lookup: {
                        dataSource: function (options) {
                            return {
                                store: darbandigroup.data,
                                filter: options.data ? ["DarbandiServiceId", "=", options.data.DarbandiServiceId] : null
                            }
                        },
                        valueExpr: "Id",
                        displayExpr: "Name"
                    }
                },
                {
                    dataField: "PostCount",
                    caption: localizer("Approved number of posts"),
                    width:'auto'
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("orgStr-list");
                            orgstructure.print();
                        }
                    }
                );
            }
        }).dxDataGrid('instance');

    },
    create: function () {
        
    }
};
$(document).ready(function () {
    orgstructure.init();
});