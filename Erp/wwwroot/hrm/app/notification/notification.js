var notify = {
    count: function () {
        $.ajax({
            url: rootPath + 'hrm/home/getnotificationcount',
            type: "post",
            success: function (response) {
                common.parseResponse(response, function (response) {
                    $('#notificationCount').text(response[0].notifyCount);
                });
            }
        });
    }
}

$(document).ready(function () {
    notify.count();
});

$("#dropdownNotification").click(function () {
    $.ajax({
        url: rootPath + 'hrm/home/getunreadnotification',
        type:"post",
        success: function (response) {
            common.parseResponse(response, function (response) {
                let notificationData = response;
                let html = ``;
                notificationData.forEach(function (val) {
                    let icon = ``;
                    let badgeTxt = ``;
                    if (val.LAId) {
                        icon = ` <i class="fa fa-sign-out-alt nav-icon text-primary mr-1" ></i>`;
                        badgeTxt = `<span class="badge badge-pill badge-primary text-white ml-1 mr-1">${localizer('Leave Application')}</span>`
                    }
                    if (val.VAId) {
                        icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning mr-1" ></i>`;
                        badgeTxt = `<span class="badge badge-pill badge-warning text-white ml-1 mr-1">${localizer('Visit Application')}</span>`
                    }
                    if (val.FEId) {
                        icon = `<i class="fas fa-2x fa-user-clock nav-icon text-success mr-1" ></i>`;
                        badgeTxt = `<span class="badge badge-pill badge-success text-white ml-1 mr-1">${localizer('Forget Entry Application')}</span>`
                    }
                    if (val.FAId) {
                        icon = ` <i class="fas fa-2x fa-route nav-icon text-info m-1" ></i>`;
                        badgeTxt = `<span class="badge badge-pill badge-info text-white ml-1 mr-1">${localizer('Field Application')}</span>`;
                    }
                    //if (val.ForNotify == 1) {
                    //    icon = ` <i class="fas fa-2x fa-bell nav-icon text-secondary m-1" ></i>`;
                    //    badgeTxt = `<span class="badge badge-pill badge-secondary text-white ml-1 mr-1">${localizer('Application Status')}</span>`;
                    //}
                    //html += `<div class="dropdown-item d-flex ntf-item"${val.ForNotify != 1 ? `onclick="allNotify.popup(${val.Id})"` : ``}>
                    html += `<div class="dropdown-item d-flex ntf-item" onclick="allNotify.popup(${val.Id})">
                    <div class="notification-icon">
                        ${icon}
                    </div>
                    <div class="notification-details flex-grow-1">
                        <p class="m-0 align-items-center message-para">
                            <span>${badgeTxt}</span>
                            <span class="flex-grow-1"></span>
                            <span class="text-small text-muted ml-auto notify-time">${moment(val.NotificationDate).fromNow()}</span>
                        </p>
                        <p class="text-small text-muted m-0 notification-text">${val.Title}</p>
                    </div>
                </div>`;
                });
                html += 
                    `<div class="text-center bottom-all-link" data-nav="allNotify" style="background-color:#dee2e6">
                        <a href="javascript:;" >${localizer("View all notification")}</a>
                    </div>`;
                $('#dropdownValues').html(html);
            })
        },
        
    });
});