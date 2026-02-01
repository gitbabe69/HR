
using Erp.APIModel.File;
using Helper;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;

namespace Erp.APIModel
{
    public class DocumentAPIHelper
    {
        string documentAPIURL = string.Empty;
        public DocumentAPIHelper(IConfiguration config)
        {
            documentAPIURL = config["documentapi:url"];
        }
        

        public List<FileType> GetFileTypes(string formType, string formSubType, bool showAll = false)
        {
            List<FileType> fileTypes = new List<FileType>();
            using (HttpClient client = new HttpClient())
            {
                var response = client.GetAsync(documentAPIURL + "/api/file/fileTypes?formType=" + formType + "&formSubType=" + formSubType + "&showAll=" + showAll).Result;
                if (response.StatusCode == System.Net.HttpStatusCode.OK)
                {
                    string respText = response.Content.ReadAsStringAsync().Result;
                    fileTypes = JsonConvert.DeserializeObject<List<FileType>>(respText);
                }
            }

            return fileTypes;
        }

        public FileRecord GetFileRecord(string fileId)
        {
            FileRecord fileRecord = new FileRecord();
            using (HttpClient client = new HttpClient())
            {
                var response = client.GetAsync(documentAPIURL + "/api/file/fileRecord?fileId=" + fileId).Result;
                if (response.StatusCode == System.Net.HttpStatusCode.OK)
                {
                    string respText = response.Content.ReadAsStringAsync().Result;
                    fileRecord = JsonConvert.DeserializeObject<List<FileRecord>>(respText).FirstOrDefault();
                }
            }

            return fileRecord;
        }

        public List<FileRecord> GetFileRecords(string dataId, int fileTypeId)
        {
            List<FileRecord> fileRecord = new List<FileRecord>();
            using (HttpClient client = new HttpClient())
            {
                var response = client.GetAsync(documentAPIURL + "/api/file/fileRecord?dataId=" + dataId + "&fileTypeId=" + fileTypeId).Result;
                if (response.StatusCode == System.Net.HttpStatusCode.OK)
                {
                    string respText = response.Content.ReadAsStringAsync().Result;
                    fileRecord = JsonConvert.DeserializeObject<List<FileRecord>>(respText);
                }
            }

            return fileRecord;
        }

        public List<FileRecord> GetFileRecords(string dataId)
        {
            List<FileRecord> fileRecord = new List<FileRecord>();
            using (HttpClient client = new HttpClient())
            {
                var response = client.GetAsync(documentAPIURL + "/api/file/fileRecords?dataId=" + dataId).Result;
                if (response.StatusCode == System.Net.HttpStatusCode.OK)
                {
                    string respText = response.Content.ReadAsStringAsync().Result;
                    fileRecord = JsonConvert.DeserializeObject<List<FileRecord>>(respText);
                }
            }

            return fileRecord;
        }

        public Stream DownloadFile(string fileId, string userId)
        {
            try
            {
                using (var client = new HttpClient())
                {
                    try
                    {
                        client.BaseAddress = new Uri(documentAPIURL);

                        var result = client.GetStreamAsync($"api/file/download?fileId={fileId}&userId={userId}").Result;
                        return result;

                    }
                    catch (Exception)
                    {
                        //File.WriteAllText(Path.Combine(_config["APIErrorLogPath"], "Error.txt"), ex.GetExceptionMessage());
                    }
                }
            }
            catch (Exception)
            {
                //File.WriteAllText(Path.Combine(_config["APIErrorLogPath"], "Error.txt"), ex.GetExceptionMessage());
            }

            return null;
        }

        public FileUploadResult UploadFile(FileUploadModel model)
        {
            FileUploadResult apiresult = new FileUploadResult();
            try
            {
                if (model.File != null && model.File.Length > 0)
                {
                    using (var client = new HttpClient())
                    {
                        try
                        {
                            client.BaseAddress = new Uri(documentAPIURL);

                            byte[] data;
                            using (var br = new BinaryReader(model.File.OpenReadStream()))
                                data = br.ReadBytes((int)model.File.OpenReadStream().Length);

                            ByteArrayContent bytes = new ByteArrayContent(data);
                            MultipartFormDataContent multiContent = new MultipartFormDataContent();
                            multiContent.Add(bytes, "file", model.File.FileName);
                            multiContent.Add(new StringContent(model.DataId), "dataId");
                            multiContent.Add(new StringContent(model.FileTypeId.ToString()), "fileTypeId");
                            multiContent.Add(new StringContent(model.CreatedBy.ToString()), "userId");

                            var result = client.PostAsync("api/file/upload", multiContent).Result;
                            var responseText = result.Content.ReadAsStringAsync().Result;
                            apiresult = JsonConvert.DeserializeObject<FileUploadResult>(responseText);
                        }
                        catch (Exception ex)
                        {
                            //File.WriteAllText(Path.Combine(_config["APIErrorLogPath"], "Error.txt"), ex.GetExceptionMessage());
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                //File.WriteAllText(Path.Combine(_config["APIErrorLogPath"], "Error.txt"), ex.GetExceptionMessage());
            }

            return apiresult;
        }

        public FileRemoveResult RemoveFile(string fileId)
        {
            FileRemoveResult result = new FileRemoveResult();
            using (HttpClient client = new HttpClient())
            {
                FileRemoveModel model = new FileRemoveModel
                {
                    FileId = fileId,
                    UserId = "client"
                };
                StringContent content = new StringContent(JsonConvert.SerializeObject(model), System.Text.Encoding.UTF8, "application/json");
                var response = client.PostAsync(documentAPIURL + "/api/file/remove", content).Result;
                if (response.StatusCode == System.Net.HttpStatusCode.OK)
                {
                    string respText = response.Content.ReadAsStringAsync().Result;
                    result = JsonConvert.DeserializeObject<FileRemoveResult>(respText);
                }
            }

            return result;
        }
    }
}
