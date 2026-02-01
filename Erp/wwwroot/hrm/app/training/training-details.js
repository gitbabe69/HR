var trainingDetails = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="training-details"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="training-details"]');
            common.setTitle(localizer("Training Details"));
            trainingDetails.layout();
            trainingDetails.get(function () {
                trainingDetails.print();
            });
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="trainingdetails-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/gettrainingdetails',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    trainingDetails.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        trainingDetails.grid = $('[data-list="trainingdetails-list"]').dxDataGrid({
            dataSource: trainingDetails.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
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
                visible: true,
                allowSearch: true,
                searchTimeout: 1
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "trainingdetails-list"
            },
            groupPanel: {
                visible: true   
            },
            grouping: {
                autoExpandAll: false,
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            trainingDetails.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'Gender',
                    caption: localizer('Gender')
                },
                {
                    dataField: 'Designation',
                    caption: localizer('Designation')
                },
                {
                    dataField: 'Address',
                    caption: localizer('Address')
                },
                {
                    dataField: 'DistrictName',
                    caption: localizer('District')
                },
                {
                    dataField: 'Source',
                    caption: localizer('Source')
                },
                {
                    dataField: "TrainingName",
                    caption: localizer('Training'),
                    groupIndex: 0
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
                            trainingDetails.delete(options.data);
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
                            trainingDetails.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("trainingdetails-list");
                            trainingDetails.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Training Details') + ")",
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
            title: data ? localizer("Edit Training Detail") : localizer("Create Training Detail"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-trainingdetails">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Training")}" id="TrainingId" name="TrainingId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Gender")}" id="GenderId" name="GenderId" data-req="true">
                                           <option value ="">---Select Gender---</option>
                                           <option value ="1">Male</option>
                                           <option value ="2">Female</option>
                                           <option value ="3">Others</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Designation")}" data-req="true" class="form-control" id="Designation" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Address")}" data-req="true" class="form-control" id="Address" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("District")}" id="DistrictId" name="DistrictId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Source")}" data-req="true" class="form-control" id="Source" />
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
                let frm = _confirm.$content.find('.form-trainingdetails');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#TrainingId').trigger('chosen:updated');
                        $('#DistrictId').trigger('chosen:updated');
                        $('#GenderId').trigger('chosen:updated');
                    }, 100);
                }

                training.get(function (response) {
                    $("#TrainingId", frm).loadList({
                        source: response
                    });
                    if (response.length === 1) {
                        $("#TrainingId option:eq(1)").attr("selected", "selected");
                    }
                });

                commonCall.getDistrict(function (dsData) {
                    $('#DistrictId').loadList({
                        source: (dsData || []),
                        textField: "NameNp",
                        selectedValue: data ? data.DistrictId : null
                    });
                    $('#DistrictId').trigger('change');
                });

                frm.submitForm({
                    url: rootPath + 'hrm/setup/posttrainingdetails',
                    onSuccess: function (response) {
                        //_confirm.close();
                        trainingDetails.layout();
                        trainingDetails.get(trainingDetails.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(trainingDetails.data, ctx.Id);
        trainingDetails.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletetrainingdetails/' + ctx.Id, ctx.Name,
            function () {
                trainingDetails.layout();
                trainingDetails.get(trainingDetails.print);
            });
    }
}
$(document).ready(function () {
    trainingDetails.init();
});