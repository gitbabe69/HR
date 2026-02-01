var employeeDocument = {
    data: [],
    grid: null,
    fileTypes: [],

    init: function () {
        $(document).on('click', '[data-tab="employeeDocument"]', function (e) {
            e.preventDefault();
            employeeDocument.initDocuments();
        });
    },

    documentFormLayout: function () {
        let html = `<div class="row sub-module-container">
                                <div id="file-type-wrap">
                                </div>
                            </div>`;

        return html;
    },

    initDocuments: function () {
        let dataId = $('#Id').val();
        let $fileTypeWrap = $('#file-type-wrap');
        $fileTypeWrap.html('');

        $.ajax({
            url: rootPath + "api/document/fileTypes?formSubType=employee",
            success: function (resp) {
                employeeDocument.fileTypes = resp;
                let html = '';

                employeeDocument.fileTypes.forEach(function (item, key) {
                    html = `<div class="upload-wrapper mb-3">
        <div class="form-row">
            <div class="form-inline upload-form">
                <button class="flupload-trigger btn btn-success btn-xs mr-3" data-id="${item.Id}" onclick="employeeDocument.browseFile(this)">Browse</button>
                <label class="mr-2"><span>${item.Name}</span></label>
                <img id="loader_${item.Id}" class="d-none" src="${rootPath}common/images/document-images/loading-bar.gif" alt="loading..." />
                `;

                    if (!item.AllowMultiple) {
                        html += `<input id="flupload_${item.Id}" name="flupload" type="file" class="uploader" style="visibility:hidden; position:absolute; top: -9999px;"
                                       data-ftid="${item.Id}"
                                       accept="${item.Extension}"
                                       data-size="${item.MaxFileSize}" />`
                    }
                    else {
                        html += `<input id="flupload_${item.Id}" name="flupload" type="file" class="uploader" style="visibility:hidden; position:absolute; top: -9999px;" multiple="multiple"
                                       data-ftid="${item.Id}"
                                       accept="${item.Extension}"
                                       data-size="${item.MaxFileSize}" />`;
                    }

                    html += `
            </div>
        </div>
        <div class="progress mt-1 d-none">
            <div class="progress-bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
            </div>
        </div>
        <div id="preview-holder-${item.Id}" class="preview-holder mt-2 d-block">
        </div>
    </div>`
                    $fileTypeWrap.append($(html));

                    $.ajax({
                        url: rootPath + "api/document/fileRecords?dataId=" + dataId + "&fileTypeId=" + item.Id,
                        beforeSend: function () {
                            $("#loader_" + item.Id).removeClass("hide");
                        },
                        complete: function () {
                            $("#loader_" + item.Id).addClass("hide");
                        },
                        success: function (files) {
                            let $previewHolder = $(`#preview-holder-${item.Id}`);

                            files.forEach(function (file, key1) {
                                employeeDocument.appendFilePreview(item.Id, file, $previewHolder);
                            });
                        }
                    })
                });

            }
        });

        $(document).on("change", ".uploader", function () {
            var $this = $(this);
            var $context = $this.closest(".upload-form");
            var ext = $this[0].files[0]["name"].split('.').pop().toLowerCase();
            var acceptedExtensions = $this.attr("accept") && typeof ($this.attr("accept")) != undefined ? $this.attr("accept").split(',') : "*.*";

            if (acceptedExtensions.indexOf("*.*") == -1 && $.inArray("." + ext, acceptedExtensions) == -1) {
                common.displayError("Invalid File Format!!!");
                return false;
            }

            var fileSizeLimit = parseFloat($this.data("size"));
            var $image_holder = $(".preview-holder", $context);

            if (!$this.attr("multiple") && !$this.attr("data-multiple")) {
                $image_holder.empty();
            }

            var files = [];
            for (var i = 0; $this[0].files[i]; i++) {
                var fileSize = parseFloat($this[0].files[i]["size"]);
                if (fileSizeLimit > 0 && fileSize > fileSizeLimit) {
                    common.displayError("File too large. Max file size : " + fileSizeLimit / (1024) + " KB", "Error");
                    $this.val('');
                    return;
                }

                files.splice(files.length, 0, $this[0].files[i]);
            }

            var ftId = $this.attr("data-ftid");
            var ft = employeeDocument.fileTypes.filter(x => x.Id == ftId)[0];
            var index = employeeDocument.fileTypes.indexOf(ft);

            uploadFile(ft.FormType, ft.Id, dataId, files, $context, function (resp) {
                let $previewHolder = $(`#preview-holder-${ft.Id}`);

                resp.Results.forEach(function (item, index) {
                    if (!ft.AllowMultiple) {
                        $(`.preview-item-${ft.Id}`).remove();
                    }

                    employeeDocument.appendFilePreview(ft.Id, item, $previewHolder);
                });
            });
        });

        let isDeleting = 0;
        let isUploading = false;
        $(document).on("click", ".btn-file-remove", function () {
            var $this = $(this);
            if (!isDeleting) {
                if (confirm("Are you sure you want to delete file: " + $this.attr("data-filename"))) {
                    $.ajax({
                        url: rootPath + "api/document/removefile?fileId=" + $this.attr("data-fileId"),
                        type: "DELETE",
                        beforeSend: function () {
                            isDeleting = 1;
                        },
                        complete: function () {
                            isDeleting = 0;
                        },
                        success: function () {
                            $("#file-" + $this.attr("data-fileId")).remove();
                        }
                    });
                }
            }

        });

        var uploadFile = function (formType, fileTypeId, dataId, files, $context, onSuccess) {
            if (isUploading)
                return;

            isUploading = true;

            var formData = new FormData();
            formData.append("formType", formType);
            formData.append("fileTypeId", fileTypeId);
            formData.append("dataId", dataId);
            $.each(files, function (i, file) {
                formData.append("file_" + i, file);
            });

            $.ajax({
                url: rootPath + "api/document/upload",
                type: "POST",
                data: formData,
                contentType: false,
                processData: false,
                beforeSend: function () {
                    $(".loader").show();
                },
                complete: function () {
                    $(".loader").hide();
                    isUploading = false;
                },
                success: function (resp) {
                    if (resp.status == "fail") {
                        popupAlert(resp.Message);
                    }
                    else {
                        if (onSuccess)
                            onSuccess(resp);
                    }
                },
                xhr: function () {
                    var xhr = new window.XMLHttpRequest();

                    xhr.upload.addEventListener("progress", function (evt) {
                        if (evt.lengthComputable) {
                            var percentComplete = evt.loaded / evt.total;
                            percentComplete = parseInt(percentComplete * 100);
                            $(".progress-bar", $context).css("width", percentComplete + "%");

                            if (percentComplete == 100) {
                                $(".progress-bar", $context).addClass("d-none");
                                $(".progress-bar", $context).css("width", "0");
                                $(".progress-bar", $context).removeClass("d-none");
                            }
                        }
                    }, false);

                    return xhr;
                },
            });
        };
    },

    appendFilePreview: function (fileTypeId, file, $previewHolder) {
        let htmlfiles = `<div id="file-${file.FileId}" class="preview-item preview-item-${fileTypeId} d-flex">
                                                    <div class="preview-icon">
                                                        <img src="${rootPath}common/images/document-images/${file.Icon}" alt="" />
                                                    </div>
                                                    <div class="preview-doc-name ml-1">
                                                        <a target="_blank" href="${rootPath}api/document/download?fileId=${file.FileId}" class="preview-file-name d-block">${file.FileName}</a>
                                                    </div>
                                                    <div class="preview-doc-action ml-3">
                                                        <a href="javascript:;" class="btn-file-remove" data-fileId="${file.FileId}" data-filename="${file.FileName}">Delete</a>
                                                    </div>
                                                </div>`;

        $previewHolder.append($(htmlfiles));
    },

    browseFile: function (item) {
        $("#flupload_" + $(item).attr("data-id")).click();
    }

}
$(document).ready(function () {
    employeeDocument.init();
});