var uploadattendancedata = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="upload-attendance-data"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="upload-attendance-data"]');
            common.setTitle(localizer('Upload Attendance Device Data'));
            uploadattendancedata.layout();
            uploadattendancedata.print();
            
        });
    },
    layout: function () {
        showLoader();
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-upload-attendance-data">
                            <div class="row">
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId"></select>
                                </div>                            
                                 <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Device Type")}" id="DeviceTypeId">
                                        <option value="0">${localizer("-- All --")}</option>
                                        <option value="1">${localizer("Time Watch")}</option>
                                        <option value="2">${localizer("ZK Device")}</option>
                                        <option value="3">${localizer("Digicom")}</option>
                                        <option value="4">${localizer("AI Face")}</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-3" style="margin-top:22px">
                                    <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>
                                </div>
                            </div>                          
                        </form>
                        <br/>
                         <div data-list="DeviceData-List"></div>
                    </div>  
                </div>
            </div>`;
        common.setWorkspace(html);
        common.validateForm('.form-upload-attendance-data');
        $(".chosen-select").chosen({ width: "100%" });
        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail
            });
            if (response.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
            }
        });
        $('.form-upload-attendance-data').getReportData({
            url: rootPath + 'hrm/setup/getofficedevicedata',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    uploadattendancedata.data = response;
                    uploadattendancedata.print();
                });
            }
        });
        hideLoader();
    },
    print: function () {
        dashboard.grid = $('[data-list="DeviceData-List"]').dxDataGrid({
            dataSource: uploadattendancedata.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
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
                storageKey: "uploadattendancedata-List"
            },
            showRowLines: true,
            showBorders: true,

            columns: [
                {
                    dataField: 'OfficeName',
                    caption: localizer('Office Name')
                },
                {
                    dataField: 'DeviceTypeName',
                    caption: localizer('Device Type'),
                    alignment: 'center'
                },
                {
                    dataField: 'DeviceSerialNo',
                    caption: localizer('Device Serial No'),
                    alignment: 'center'
                },
                {
                    dataField: 'DeviceIp',
                    caption: localizer('Device IP'),
                    alignment: 'center'
                },
                {
                    caption: localizer('Action'),
                    alignment: 'center',
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`
                        <form class="form-importattendance">
                           <div class="row">
                                <div class="col-md-8">
                                    <input type="file" class="form-control file" id="fileUpload" accept=".json,.dat"/>
                                </div>
                                <div class="col-md-4 mt-1">
                                    <input type="button" data-deviceId="${options.data.Id}" class="btn btn-info btn-sm float-left" data-style="expand-left" onclick="uploadattendancedata.uploadData(this);" value="${localizer('Upload File')}" />
                                </div>
                            </div>
                        </form>`);
                    }
                }
            ],

            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("uploadattendancedata-List");
                            uploadattendancedata.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Upload Attendance Device') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },
    uploadData: function (elm) {
        var fileselected = $('#fileUpload').val();
        if (fileselected) {
            $.confirm({
                title: localizer('Please'),
                content: localizer('Make sure the file belongs to the same office?'),
                    buttons: {
                        confirm: {
                            text: localizer('Save'),
                            btnClass: 'btn-success',
                            action: function () {
                                var deviceid = $(elm).attr('data-deviceId');
                                var fileUpload = $("#fileUpload").get(0);
                                //var fileUpload = $(elm).prev("#fileUpload").get(0);
                                var files = fileUpload.files;
                                var fileData = new FormData();

                                if (files.length === 0) {
                                    alert("Please select File");
                                    return;
                                }
                                for (var i = 0; i < files.length; i++) {
                                    fileData.append('deviceDataJson', files[i]);
                                    fileData.append("deviceId", deviceid);
                                }
                                showLoader();
                                $.ajax({
                                    url: rootPath + 'hrm/setup/uploaddevicedate',
                                    type: "post",
                                    contentType: false, // Not to set any content header
                                    processData: false, // Not to process data
                                    data: fileData,
                                    success: function (response) {
                                    
                                        if (response.HasError) {
                                            hideLoader();
                                            common.handleError(response);
                                            return false;
                                        }
                                        common.handleMessage(response);
                                        hideLoader();

                                    }
                                });
                            }
                        },
                        cancel: {
                            text: localizer('Cancel'),
                            btnClass: 'btn-red',
                            action: function () {

                            }
                        }
                    }
                });
        }
        else {
            $.alert({
                type: 'orange',
                icon: 'fa fa-warning',
                title: localizer('Error'),
                content: localizer('Please select a file first!')
            });
        }
    }
};
$(document).ready(function () {
    uploadattendancedata.init();
});