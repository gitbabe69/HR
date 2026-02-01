var profile = {
    init: function () {
        $(document).on('click', '[data-link="profile"]', function () {
            common.hideTitle();
            let oldSrc = $('#userDropdown').attr('src');
            oldSrc = getFinalfilePath(oldSrc);
            let html = '<div class="row">';
            html +=
                '   <div class="col-md-6">  ' +
                '       <div class="card card-profile-1 mb-4">  ' +
                '           <div class="card-body text-center">  ' +
                '               <div class="card-title with-border">' + localizer('Update Profile Image') + '</div>  ' +
                '               <div class="avatar box-shadow-2 mb-3" style="width:130px;height:130px;">  ' +
                '                   <img data-avatar src="' + oldSrc + '" alt="" style="height:100%;width:100%;">  ' +
                '               </div>  ' +
                '               <h5 class="m-0">' + $('[data-me]').text() + '</h5>  ' +
                '               <p class="mt-0 text-left"><input onchange="profile.showImage(this)" type="file" id="avatar-file" style="font-size:10px;"/></p>  ' +
                '               <button class="btn btn-primary btn-rounded ladda-button" id="update-avatar" data-style="expand-left" type="button"><span class="ladda-label">' + localizer('Update') + '</span></button>  ' +
                '           </div>  ' +
                '       </div>  ' +
                '  </div>  ';
            permission.getStaticUser().done(function (status) {
                if (!status) {
                    html +=
                        '   <div class="col-md-6">  ' +
                        '       <div class="card card-profile-1 mb-4">  ' +
                        '           <div class="card-body">  ' +
                        '               <div class="card-title with-border">'+ localizer('Change Password') +'</div>  ' +
                        '               <form class="change-password">  ' +
                        '                   <div class="form-group">  ' +
                    '                       <label for="OldPassword">' + localizer('Current password') + '</label>  ' +
                    '                       <input class="form-control" data-val="true" data-val-required="' + localizer('The Current password field is required.') + '" id="OldPassword" name="OldPassword" placeholder="' + localizer('Current password') + '" type="password">  ' +
                        '                       <span class="field-validation-valid" data-valmsg-for="OldPassword" data-valmsg-replace="true"></span>  ' +
                        '                   </div>  ' +
                        '                   <div class="form-group">  ' +
                    '                       <label for="NewPassword">' + localizer('New password') + '</label>  ' +
                    '                       <input class="form-control" data-val="true" data-val-length="' + localizer('The new password must be at least 5 characters long.') + '" data-val-length-max="100" data-val-length-min="5" data-val-required="' + localizer('The new password field is required.') + '" id="NewPassword" name="NewPassword" placeholder="' + localizer('New password') + '" type="password">  ' +
                        '                       <span class="field-validation-valid" data-valmsg-for="NewPassword" data-valmsg-replace="true"></span>  ' +
                        '                   </div>  ' +
                    '                   <div class="form-group">  ' +
                    '                           <label for="ConfirmPassword">' + localizer('Confirm new password') + '</label>  ' +
                    '                       <input class="form-control" data-val="true" data-val-equalto="' + localizer('The new password and confirm password not matched.') + '" data-val-equalto-other="*.NewPassword" id="ConfirmPassword" name="ConfirmPassword" placeholder="' + localizer('Confirm new password') + '" type="password">  ' +
                        '                       <span class="field-validation-valid" data-valmsg-for="ConfirmPassword" data-valmsg-replace="true"></span>  ' +
                    '                   </div>  ' +
                    '                   <button class="btn btn-primary btn-rounded ladda-button" data-style="expand-left" type="submit"><span class="ladda-label">' + localizer('Update') + '</span></button>  ' +
                        '               </form>  ' +
                        '           </div>  ' +
                        '       </div>  ' +
                        '  </div>  ';
                }
                html += '</div>';
                $('[work-space]').html(html);

                common.validateForm('.change-password');

                $(document).on('submit', '.change-password', function (e) {
                    e.preventDefault();
                    let form = $(this);
                    let param = $(form).serialize();
                    $.ajax({
                        type: 'post',
                        url: rootPath + 'user/changepassword',
                        data: param,
                        beforeSend: function () {
                            common.lockForm(form);
                        },
                        complete: function () {
                            common.unlockForm(form);
                        },
                        success: function (response) {
                            common.handleMessage(response, 'Password changed successfully.');
                            common.resetForm(form);
                        },
                        error: function (response) {
                            common.handleError(response);
                        }
                    });
                });

                $(document).on('click', '#update-avatar', function () {
                    let btn = $(this);
                    let file = document.getElementById('avatar-file');
                    if (file && file.files[0] && file.files[0].type.match(/image.*/)) {
                        let formData = new FormData();
                        formData.append('image', file.files[0]);
                        $.ajax({
                            url: rootPath + 'user/updatephoto',
                            type: 'post',
                            data: formData,
                            processData: false,
                            contentType: false,
                            beforeSend: function () {
                                common.lockButton(btn);
                            },
                            complete: function () {
                                common.unlockButton(btn);
                            },
                            success: function (result) {
                                $(file).val('');
                                common.handleMessage(result, 'Profile picture updated.');
                                $('#userDropdown').attr('src', $('[data-avatar]').attr('src'));
                            },
                            error: function (result) {
                                common.handleError(result);
                            }
                        });
                    }
                });
            });


        });

        $(document).on('change', '#my-status', function () {
            let ctx = $(this);
            let val = $(this).is(':checked');
            $.ajax({
                url: rootPath + 'user/changestatus',
                data: { status: val },
                type: 'post',
                success: function () {
                    let txt = $(ctx).closest('label').find('.status-label');
                    $(txt).text(val ? 'Online' : 'Offline');
                }
            });
        });
    },

    showImage: function (ctx) {
        let file = ctx.files[0];
        let imgType = /image.*/;
        if (!file || !file.type.match(imgType)) {
            $(ctx).attr('value', '');
            $('[data-avatar]').attr('src', "/content/images/no_image.jpg");
        }
        else {
            let reader = new FileReader();

            reader.onload = function (e) {
                $('[data-avatar]').attr('src', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    }
};

$(document).ready(function () {
    profile.init();
});