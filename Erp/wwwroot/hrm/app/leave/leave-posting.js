var leavePosting = {
    data: [],
    grid: null,
    editFirstLoad: null,
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    IsOneStepApprovalApplicable: false,
    isOfficeWise: false,
    isLeavePerservice: false,
    init: function () {
        $(document).on('click', '[data-nav = "leave-posting"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                leavePosting.compAttachDocument = data.IsApplicationFileCompulsory;
                leavePosting.IsOneStepApprovalApplicable = data.IsOneStepApprovalApplicable;
                leavePosting.isOfficeWise = data.IsOfficeWiseRecommendApprovedApplicable;
                leavePosting.isLeavePerservice = data.IsLeaveAsPerServiceType
                leavePosting.create();
                editFirstLoad = false;
            });
        });
    },

   
    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-10',
            title: (data ? (data.Details === 3 ? data.EmployeeName : localizer("Edit Leave Posting")) : localizer("Create Leave Posting")),
            content: function () {

                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-8">
                                <form class="form-leaveposting">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select"  data-label="${localizer("Employee")}" id="PEmployeeId" name="EmployeeId" data-req="true"></select>
                                            </div>
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Leave Type")}" id="LeaveType" name="LeaveTypeId" data-req="true"></select>
                                                <input type="hidden" name="LeaveTypeName"  id="LeaveTypeName" class="form-control form-control-sm"/>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer("From Miti")}" id="FromMiti" name="DateFrom" data-req="true"/>
                                            </div>
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer("To Miti")}" id="ToMiti" name="DateTo" data-req="true"/>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm" data-val="true" data-label="${localizer("Subject")}" Id="Subject" name="Subject" data-req="true" />
                                            </div>
                                            <div class="col-md-6 IsHalfDayDiv">
                                                <label class="checkbox checkbox-success mt-4">
                                                    <input type="checkbox" data-label="Half Day" id="IsHalfDay" name="IsHalfDay" value="true"/>
                                                    <span>${localizer("Half Day")}</span><span class="checkmark"></span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-12">
                                                <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                            </div>
                                        </div>
                                    </div> `
                        ;

                    if (leavePosting.isOfficeWise){
                             html += `
                                    <div class="form-group" id="ShowAllApproverWrapper">
                                        <div class="row">
                                            <div class="col-md-12 d-flex justify-content-end align-items-center">
                                                <label class="checkbox checkbox-success mb-0">
                                                    <input type="checkbox" id="ShowAllApprover" data-label="${localizer("All Approvers")}" />
                                                    <span class="checkmark"></span>
                                                    All Approvers
                                                </label>
                                            </div>
                                        </div>
                                    </div> `
                             ;

                        }

                    html += `
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Recommend By")}" id="RecommendBy" name="RecommendBy" data-req="true"></select>
                                            </div>

                                            <div class="col-md-6">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Approved By")}" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Approved Date")}" Id="ApprovedDate" name="ApprovedDate" data-req="true" />
                                            </div>
                                            <div class="col-md-6">
                                            </div>
                                        </div>
                                    </div> `;
                    if (!data || data.Details !== 3) {
                        html += `
                                    <div class="form-group" >
                                        <div class="row">
                                            <div class="col-md-6">
                                                  <label>${localizer("Choose Document")}</label> 
                                                  <input type="file" data-req="true" id="File" name="Attachment" >
                                            </div>
                                            <div class="col-md-6">`;
                        if (data && data.Attachment !== null) {
                            html += `
                                                <label id="AttachDocument">${localizer("Attach Document")}</label></br>
                                                <a href="javascript:;" data-id= "${data.Attachment}" onclick="leavePosting.download(this)" class="text-success mr-2">
                                                    <i class="nav-icon fa fa-file-download"> Download</i>
                                                </a>`;
                        }
                        html += `
                                            </div>                                       
                                        </div>
                                    </div>`;
                    }
                    html += `
                                    <div class="form-group">
                                        <input type="hidden" name="Holidays" id="Holidays">
                                        <input type="hidden" name="Weekoffdays" id="Weekoffdays">
                                        <input type="hidden" name="SelectedDays" id="SelectedDays">
                                        <input type="hidden" name="RemainingDays" id="RemainingDays">
                                    </div>  `;

                    if (!data || !(data.Details === 3)) {
                        html += `
                               <div class="form-group form-footer  float-right">
                                    <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                               </div>
                                `;
                    }

                    html += `</form>
                        </div>
                        <div class="col-md-4">
                            <div class="row">
                                <div class="form-group col-md-12">
                                    <div class="ibox-content">
                                        <div>
                                            <div class="text-bold">
                                                <span class="text-primary" >${localizer("Opening Leave")}:- </span>
                                                <label class="control-label text-primary" id="lblOpeningLeave">0</label>
                                                <br/>
                                                <span class="text-primary" >${localizer("LastYear Absent")}:- </span>
                                                <label class="control-label text-primary" id="lbllastYearAbsent">0</label>
                                                <br/>
                                                <span class="text-primary" >${localizer("Current Year Leave")}:- </span>
                                                <label class="control-label text-primary" id="lblCurrentLeave">0</label>
                                            </div>
                                            <div class="progress" style="height: 6px;">
                                                <div class="progress-bar" role="progressbar" style="width:100%"></div>
                                            </div>
                                            <div class="text-bold mt-2">
                                                <span class="text-warning">${localizer("Leave Taken")}:- </span>
                                                <label class="control-label text-warning lblLeaveTaken" id="lblLeaveTaken">0</label>
                                                <span class="text-success ml-3">${localizer("Remaining Leave")}:- </span>
                                                <label class="control-label text-success" id="lblRemainingLeave">0</label>
                                            </div>
                                            <div class="progress" style="height: 7px;">
                                                <div class="progress-bar pb-leavetaken bg-warning" data-toggle="tooltip" data-placement="bottom" title="Loading..." style="width:50%"></div>
                                                <div class="progress-bar pb-remainingleave bg-success" data-toggle="tooltip" data-placement="bottom" title="Loading..." style="width:50%"></div>
                                            </div>
                                            <!--added-->
                                            <div class="text-bold mt-2">
                                                <span class="text-primary">${localizer("Selected Days")}:-</span>
                                                <label class="control-label text-primary" id="lblSelectedDays">0</label>
                                            </div>
                                            <div class="progress progress-small" style="height: 3px;">
                                                <div class="progress-bar bg-primary" role="progressbar" style="width: 100%"></div>
                                            </div>
                                            <div class="text-bold mt-2">
                                                <span class="text-warning">${localizer("Leave Days")}:-</span>
                                                <label class="control-label text-warning" id="lblLeaveDays">0</label>
                                            </div>
                                            <div class="progress progress-small" style="height: 3px;">
                                                <div class="progress-bar bg-warning" role="progressbar" style="width: 100%"></div>
                                            </div>
                                            <!--addded-->
                                            <div class="text-bold mt-2">
                                                <span style="color:#9b59b6">${localizer("Public Holidays")}:- </span>
                                                <label class="control-label" id="lblHolidays" style="color:#9b59b6">0</label>
                                            </div>
                                            <div class="progress progress-small" style="height: 3px;">
                                                <div class="progress-bar" role="progressbar" style="width: 100%;  background-color:#9b59b6"></div>
                                            </div>
                                            <div class="text-bold mt-2">
                                                <span style="color:#9b59b6">${localizer("Weekoff Days")}:- </span>
                                                <label class="control-label" id="lblWeekoffdays" style="color:#9b59b6">0</label>
                                            </div>
                                            <div class="progress progress-small" style="height: 3px;">
                                                <div class="progress-bar" role="progressbar" style="width: 100%; background-color:#9b59b6"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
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
                showLoader();
                //debugger;
                let frm = _confirm.$content.find('.form-leaveposting');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                if (leavePosting.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
                }

                $("#FromMiti").attr("disabled", "disabled");
                $("#ToMiti").attr("disabled", "disabled");

                let dfDB = dashboard.actFyDB.split("-");
                leavePosting.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                leavePosting.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FromMiti").attr('data-disable-before', leavePosting.disableBefore);
                $("#FromMiti").attr('data-disable-after', leavePosting.disableAfter);
                $("#ToMiti").attr('data-disable-before', leavePosting.disableBefore);
                $("#ToMiti").attr('data-disable-after', leavePosting.disableAfter);
                common.initNpDateMask();

                $(".IsHalfDayDiv").hide();

                $('#Title', frm).focus();
                $('.miti', frm).on('change', function () {
                    leavePosting.onDateChange();
                });

                $('#PEmployeeId', frm).on('change', function () {
                    $("#LeaveType").val("");
                    $('#LeaveType').trigger('chosen:updated');
                    leavePosting.PutEmptyLabel();
                });

                employee.getDropdown(function (response) {
                    $("#PEmployeeId", frm).loadList({
                        source: response,
                        employeeDD: true,
                    });
                    if (response.length === 1) {
                        $("#PEmployeeId option:eq(1)").attr("selected", "selected");
                    }
                    //Leave Type loading
                    leaveType.get(function (response) {
                        $("#LeaveType", frm).loadList({
                            source: response[0].LeaveTypeDetail,
                        });
                        if (response[0].LeaveTypeDetail.length === 1) {
                            $("#LeaveType option:eq(1)").attr("selected", "selected");
                        }


                        //Recommender and Approver
                        $.ajax({
                            url: rootPath + "hrm/employee/getrecommenderapproverlist",
                            data: { allApprover: true },
                            success: function (response) {
                                
                                common.parseResponse(response, function (data) {
                                    let currentOfficeId = permission.userOffice;
                                    let allApprovers = data[0].Approver;
                                    let approverSource = leavePosting.isOfficeWise ? allApprovers.filter(x => x.OfficeId == currentOfficeId) : allApprovers;


                                    $("#RecommendBy", frm).loadList({
                                        source: data[0].Recommender,
                                        raEmployeeDD: true
                                    });
                                    if (data[0].Recommender && data[0].Recommender.length === 1) {
                                        $("#RecommendBy option:eq(1)").attr("selected", "selected");
                                    }
                                    $("#ApprovedBy", frm).loadList({
                                        source: approverSource,
                                        raEmployeeDD: true
                                    });

                                    //if (!leavePosting.isOfficeWise) {
                                    //    $("#ShowAllApproverWrapper").hide();
                                    //} else {
                                    //    $("#ShowAllApproverWrapper").show();

                                        $("#ShowAllApprover").on("change", function () {
                                            let checked = $(this).is(":checked");
                                            $("#ApprovedBy", frm).loadList({
                                                source: checked ? allApprovers : approverSource,
                                                raEmployeeDD: true
                                            });
                                        });

                                        if (data[0].Approver && data[0].Approver.length === 1) {
                                            $("#ApprovedBy option:eq(1)").attr("selected", "selected");
                                        }
                                    }
                                );
                                // populate data on edit mode
                                if (data) {
                                    editFirstLoad = true;
                                    //data.Attachment = '';
                                    common.populateData(frm, data);
                                    leavePosting.GetLeaveBalancePerEmployee();
                                    leavePosting.GetDateDifference();
                                    if (data.IsHalfDay === true) {
                                        $(".IsHalfDayDiv").show();
                                    }
                                    if (data.Details === 2) {
                                        $("#FromMiti").removeAttr("disabled", "disabled");
                                        $("#ToMiti").removeAttr("disabled", "disabled");
                                    }
                                    if (data.Details === 3) {
                                        common.readonlyForm(frm);
                                    }
                                    $('#PEmployeeId').trigger('chosen:updated');
                                    $('#LeaveType').trigger('chosen:updated');
                                    $('#RecommendBy').trigger('chosen:updated');
                                    $('#ApprovedBy').trigger('chosen:updated');
                                }
                                hideLoader();
                            }
                        });
                    });
                    
                });
                // One step Approval
                if (leavePosting.IsOneStepApprovalApplicable === true) {
                    $("#RecommendBy").closest(".col-md-6").hide();

                    $("#RecommendBy").val($("#ApprovedBy").val());

                    $("#ApprovedBy").on("change", function () {
                        $("#RecommendBy").val($(this).val());
                    });
                } else {
                    $("#RecommendBy").closest(".col-md-6").show();
                }

                //if (leavePosting.IsOneStepApprovalApplicable === true) {
                //    $("#RecommendBy").closest(".col-md-6").hide();

                //    if ($("#HiddenRecommendBy").length === 0) {
                //        $('<input>').attr({
                //            type: 'hidden',
                //            id: 'HiddenRecommendBy',
                //            name: 'RecommendBy'
                //        }).appendTo('.form-leaveposting');
                //    }

                //    $("#ApprovedBy").on("change", function () {
                //        $("#HiddenRecommendBy").val($(this).val());
                //    });
                //    $("#HiddenRecommendBy").val($("#ApprovedBy").val());
                //} else {
                //    $("#RecommendBy").closest(".col-md-6").show();
                //    $("#HiddenRecommendBy").remove();
                //}

                $("#IsHalfDay", frm).click(function () {
                    let fromMiti = $("#FromMiti").val();
                    if ($(this).is(":checked")) {
                        $("#ToMiti").val(fromMiti);
                        leavePosting.onDateChange();
                    }
                });

                //Get Number Of leave Per Employee
                $("#LeaveType", frm).on("change", function () {
                    let LeaveType = $("#LeaveType").val();
                    if (LeaveType > 0) {
                        leavePosting.GetLeaveBalancePerEmployee();
                    }
                });

                $("#LeaveType", frm).change(function () {
                    var leaveTypeName = $("#LeaveType option:selected").text();
                    $("#LeaveTypeName").val(leaveTypeName);
                });

                frm.submitForm({
                    //resetForm: false,
                    beforeSend: function () {
                        let frommiti = $("#FromMiti").val();
                        let tomiti = $("#ToMiti").val();
                        if (frommiti > tomiti) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: `${localizer("Error")}`,
                                content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                            });
                            return false;
                        }
                        return true;
                    },
                    url: rootPath + 'hrm/leaveapplication/postleaveapplication',
                    onSuccess: function (response) {                      
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            leavePostingList.layout();
                            leavePostingList.get(function () {
                                leavePostingList.print();
                            });
                            //leavePosting.PutEmptyValue();
                            //$("#lblOpeningLeave").text(0);
                            //$("#lblCurrentLeave").text(0);
                            //$("#lblLeaveTaken").text(0);
                            //$("#lblRemainingLeave").text(0);
                            //$("#ApprovedDate").val('');
                            //$("#LeaveType").val('');
                            //$("#LeaveTypeName").val('');
                            //$('#LeaveType').trigger('chosen:updated');
                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { LAId: response[0].Id },
                                onSuccess: function (response) {
                                    common.parseResponse(response, function (response) {
                                        $.ajax({
                                            url: rootPath + 'hrm/setup/sendemail',
                                            data: { LAId: response[0].Id },
                                            type: 'post',
                                            onSuccess: function () {

                                            }
                                        });
                                    });
                                }
                            });
                        });
                    }
                });
            }
        });
    },

    GetLeaveBalancePerEmployee: function () {
        var leaveTypeId = $("#LeaveType").val();
        var employeeId = $("#PEmployeeId").val();
        var leaveAppId = $("#Id").val();
        leavePosting.PutEmptyLabel();
        //$("#lblOpeningLeave").text('');
        //$("#lblCurrentLeave").text('');
        //$("#lblLeaveTaken").text('');
        //$("#lblRemainingLeave").text('');
        //$("#lblHolidays").text(0);
        //$("#lblWeekoffdays").text(0);
        //$("#lblSelectedDays").text(0);
        //$("#lblLeaveDays").text(0);

        $.ajax({
            url: rootPath + 'hrm/leaveapplication/loadleavebalance',
            data: { LeaveTypeId: leaveTypeId, EmployeeId: employeeId, LeaveAppId: leaveAppId },
            success: function (response) {
                common.parseResponse(response, function (data) {
                    let AssignedLeave = data[0].OpeningLeave + data[0].CurrentLeave;
                    let RemainingLeave = AssignedLeave - data[0].LeaveTaken - data[0].TotalAbsent;
                    let takenPer = (data[0].LeaveTaken / AssignedLeave) * 100 + "%";
                    let remainPer = (RemainingLeave / AssignedLeave) * 100 + "%";
                    $('.pb-leavetaken').attr('title', 'Taken: ' + takenPer).css("width", takenPer);
                    $('.pb-remainingleave').attr('title', 'Remaining: ' + remainPer).css("width", remainPer);

                    //$("#lblAssignedLeave").text(data[0].AssignedLeave);
                    $("#lblOpeningLeave").text(data[0].OpeningLeave);
                    $("#lbllastYearAbsent").text(data[0].TotalAbsent);
                    $("#lblCurrentLeave").text(data[0].CurrentLeave);
                    $("#lblLeaveTaken").text(data[0].LeaveTaken);
                    $("#lblRemainingLeave").text(RemainingLeave);

                    if (editFirstLoad === false) {
                        if (AssignedLeave === 0 || RemainingLeave === 0 || RemainingLeave < 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: localizer('Not Enough!'),
                                content: AssignedLeave === 0 ? localizer('Total Leave count is Zero.') : localizer('Remaining Leave count is Zero.')
                            });
                            $("#FromMiti").attr("disabled", "disabled");
                            $("#ToMiti").attr("disabled", "disabled");
                            $("#FromMiti").val('');
                            $("#ToMiti").val('');
                        }
                        else {
                            $("#FromMiti").removeAttr("disabled", "disabled");
                            $("#ToMiti").removeAttr("disabled", "disabled");
                            $("#FromMiti").val('');
                            $("#ToMiti").val('');
                        }
                    }

                });
            }
        });
    },

    onDateChange: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();

        if (toMiti === "" && fromMiti !== "") {
            $(".IsHalfDayDiv").show();
        }

        if (toMiti !== fromMiti && toMiti !== "") {
            $("#IsHalfDay").prop("checked", false);
            $(".IsHalfDayDiv").hide();
        }

        if (fromMiti !== "" && toMiti !== "") {
            let _frommiti = fromMiti.replaceAll("-", "");
            let _toMiti = toMiti.replaceAll("-", "");
            if (_frommiti > _toMiti) {
                $.alert({
                    type: 'red',
                    icon: 'fas fa-exclamation',
                    title: `${localizer("Error")}`,
                    content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                });
                $("#FromMiti").val('');
                $("#ToMiti").val('');
            }
            else {
                leavePosting.GetDateDifference();
                leavePosting.DataExistInSelectedDate();
            }
        }
    },

    GetDateDifference: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();
        let leaveTypeId = $("#LeaveType").val();
        let isHalfDay = $("#IsHalfDay").prop("checked");
        var employeeId = $("#PEmployeeId").val();

        let totalLeave = +$("#lblOpeningLeave").text() + +$("#lblCurrentLeave").text();
        let leaveTaken = $("#lblLeaveTaken").text();
        let remainingLeave = $("#lblRemainingLeave").text();

        $.ajax({
            url: rootPath + 'hrm/leaveapplication/leaveappliedbyemployee',
            data: { nDateFrom: fromMiti, nDateTo: toMiti, LeaveTypeId: leaveTypeId, IsHalfDay: isHalfDay, EmployeeId: employeeId },
            success: function (response) {
                common.parseResponse(response, function (data) {
                    $("#lblHolidays").text(data[0].Holiday);
                    $("#lblWeekoffdays").text(data[0].Weekoffday);
                    $("#lblSelectedDays").text(data[0].Selectedday);
                    $("#lblLeaveDays").text(data[0].Leaveday);

                    $("#Holidays").val(data[0].Holiday);
                    $("#Weekoffdays").val(data[0].Weekoffday);
                    $("#SelectedDays").val(data[0].Selectedday);
                    $("#RemainingDays").val(remainingLeave);

                    if (editFirstLoad === false) {
                        //if (remainingLeave < data[0].Selectedday || totalLeave === leaveTaken) {
                        if (remainingLeave < data[0].Leaveday || totalLeave === leaveTaken) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer('Employee does not have enough Leave of')} ` + data[0].Leaveday + ` ${localizer('day')}</h4>`
                            });
                            $("#ToMiti").val('');
                            $("#lblHolidays").text(0);
                            $("#lblWeekoffdays").text(0);
                            $("#lblSelectedDays").text(0);
                            $("#lblLeaveDays").text(0);
                            return false;
                        }
                    }
                });
            }
        });
        this.editFirstLoad = false;
    },

    DataExistInSelectedDate: function () {
        var fromMiti = $("#FromMiti").val();
        var toMiti = $("#ToMiti").val();
        var id = $("#Id").val();
        var employeeId = $("#PEmployeeId").val();
        var lsHalfDay = $("#IsHalfDay").prop("checked");

        $.ajax({
            url: rootPath + 'hrm/employee/countemployeeleavevisitatt',
            data: { nFromDate: fromMiti, nToDate: toMiti, EmployeeId: employeeId, laId: id, laHalfDay: lsHalfDay },
            success: function (response) {
                common.validateResponse(response);
                common.parseResponse(response, function (data) {
                    if (data[0].LeaveCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already taken in Leave Application')}</h4>`
                        });
                        leavePosting.PutEmptyValue();
                    }
                    else if (data[0].VisitCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Visit Application')}</h4>`
                        });
                        leavePosting.PutEmptyValue();
                    }
                    //else if (data[0].AttendCount > 0) {
                    //    $.alert({
                    //        type: 'red',
                    //        icon: 'fas fa-exclamation',
                    //        title: '',
                    //        content: `<h4>${localizer('Already Present(Attendance) in selected date')}</h4>`
                    //    });
                    //    leavePosting.PutEmptyValue();
                    //}
                    else if (data[0].LeaveInProcessCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Leave Application for process')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                    else if (data[0].VisitInProcessCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Visit Application for process')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                });
            }
        });
    },

    PutEmptyValue: function () {
        $("#FromMiti").val('');
        $("#ToMiti").val('');
        $("#lblHolidays").text(0);
        $("#lblWeekoffdays").text(0);
        $("#lblSelectedDays").text(0);
        $("#lblLeaveDays").text(0);
    },
    PutEmptyLabel: function () {
        $("#lblOpeningLeave").text('');
        $("#lblCurrentLeave").text('');
        $("#lblLeaveTaken").text('');
        $("#lblRemainingLeave").text('');
        $("#lblHolidays").text(0);
        $("#lblWeekoffdays").text(0);
        $("#lblSelectedDays").text(0);
        $("#lblLeaveDays").text(0);
    },

    download: function (ctx) {
        var fileName = $(ctx).attr('data-id');
        let filePath = getFilePath(fileName);
        $(ctx).attr({ target: '_blank', href: filePath });
    }
}

$(document).ready(function () {
    leavePosting.init();
});
