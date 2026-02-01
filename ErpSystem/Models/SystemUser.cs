using Helper;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Net.NetworkInformation;
using static ErpSystem.SessionData;

namespace ErpSystem
{
    public class UserInfo
    {
        public int Id { get; set; }
        public string UserName { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Salt { get; set; }
        public int? Modules { get; set; }
        public bool IsAdmin { get; set; }
        public bool IsStatic { get; set; }
        public bool IsActive { get; set; }
        public string Photo { get; set; }
    }

    public partial class SystemUser : SystemBase
    {
        public SystemUser(SystemDatabase db) : base(db)
        {
        }
        //public int Id { get; set; }
        //public string UserName { get; set; }
        //public string Name { get; set; }
        //public string Email { get; set; }
        //public string Password { get; set; }
        //public string Salt { get; set; }
        //public int? Modules { get; set; }
        //public bool IsAdmin { get; set; }
        //public bool IsStatic { get; set; }
        //public bool IsActive { get; set; }
        //public string Photo { get; set; }

        public LoginUser GetLoginUser(string userName)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userName", userName);
            var dt = db.ExecuteDataTable(CommandType.StoredProcedure, "sp_Login_User", p);
            var result = dt.TransformToObject<LoginUser>();
            return result;
        }

        public UserInfo GetUser(string userName)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userName", userName);
            var q = "Select * from [User] Where IsActive = 'True' and (userName = @userName or Email = @userName);";
            var dt = db.ExecuteDataTable(CommandType.Text, q, p);
            if (dt == null || dt.Rows.Count == 0)
            {
                return null;
            }
            return dt.TransformToDIObject<UserInfo>(new UserInfo());
        }

        public IList<ModuleDto> OfficeModules()
        {
            //var q = @"Select m.Id, m.Name from ModuleConfig c
            //          Inner Join Module m on c.ModuleId = m.Id";
            var q = @"Select Id, Name from Module";
            return db.ExecuteDataTable(CommandType.Text, q).TransformToDIList<ModuleDto>((new ModuleDto()));
        }

        public IList<ModuleDto> UserModules(int userId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userId", userId);
            return db.ExecuteDataTable(CommandType.StoredProcedure, "sp_UserModules", p).TransformToDIList<ModuleDto>((new ModuleDto()));
        }

        public DatabaseInfo DbInfo(int moduleId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@moduleId", moduleId);

            var dt = db.ExecuteDataTable(CommandType.StoredProcedure, "sp_DbInfo", p);
            return dt.TransformToObject<DatabaseInfo>();
        }

        public bool IsModuleAdmin(EModule module, int userId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@moduleId", (int)module);
            p[1] = new SqlParameter("@userId", userId);
            var q = "Select 1 from Module Where Id = @moduleId and ModuleAdmin = @userId";
            return db.ExecuteDataTable(CommandType.Text, q, p).Rows.Count > 0;
        }
        public DbResponse ChangePassword(int userId, string salt, string password)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", userId);
            p[1] = new SqlParameter("@salt", salt);
            p[2] = new SqlParameter("@password", password);
            var q = "Update [User] Set Password = @password, salt = @salt where id = @id;";
            return db.ExecuteNonQuery(CommandType.Text, q, p);
        }

        public UserInfo GetById(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            var q = "Select * from [User] Where Id = @id;";
            var dt = db.ExecuteDataTable(CommandType.Text, q, p);
            return dt.TransformToObject<UserInfo>();
        }

        public DbResponse UpdatePhoto(int userId, string path)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", userId);
            p[1] = new SqlParameter("@path", path); if (string.IsNullOrEmpty(path))
            {
                p[1].Value = DBNull.Value;
            }

            var q = "Update [User] set Photo = @path Where id = @id;";
            return db.ExecuteNonQuery(CommandType.Text, q, p);
        }

        public DbResponse SaveUser(string email, int id, string userName)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Email", email);
            p[1] = new SqlParameter("@Id", id);
            p[2] = new SqlParameter("@UserName", userName);
            if (string.IsNullOrEmpty(email))
            {
                p[0].Value = DBNull.Value;
            }
            var q = "Insert [User] (Id, Email, UserName, IsStatic, IsAdmin, IsActive, EntryDate) Values (@Id, @Email, @UserName, 1,1, 1, GETDATE())";
            return db.ExecuteNonQuery(CommandType.Text, q, p);
        }

        public GeneralLogInSetup GetGeneralLogInSetup()
        {
            return (db.ExecuteDataTable(CommandType.Text, "SELECT * FROM GeneralSetting")).TransformToObject<GeneralLogInSetup>();
        }

    }
}
