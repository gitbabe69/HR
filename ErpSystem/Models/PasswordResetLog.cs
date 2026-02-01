using Helper;
using System;
using System.Data;
using System.Data.SqlClient;

namespace ErpSystem
{
    public class PasswordResetLog
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Guid { get; set; }
        public System.DateTime Date { get; set; }
        public bool IsUsed { get; set; }
        public string Browser { get; set; }
        public string Device { get; set; }
        public string IPAddress { get; set; }
        public Nullable<System.DateTime> UsedDate { get; set; }
        public string ResetBrowser { get; set; }
        public string ResetDevice { get; set; }
        public string ResetIPAddress { get; set; }
    }

    public partial class PasswordResetLogRepo : SystemBase
    {
        public PasswordResetLogRepo(SystemDatabase db) : base(db)
        {
        }


        public DbResponse AddRecord(PasswordResetLog m)
        {
            string q = "Insert dbo.PasswordResetLog(UserId,Guid,Date,IsUsed,Browser,Device,IPAddress)" +
                        "Values(@UserId,@Guid,GetUtcDate(),'False',@Browser,@Device,@IPAddress)";
            var p = m.PrepareSQLParameters<PasswordResetLog>();
            return db.ExecuteNonQuery(CommandType.Text, q, p);
        }

        public PasswordResetLog GetLog(string guid)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@guid", guid);
            string q = "Select * from PasswordResetLog Where guid = @guid;";
            var dt = db.ExecuteDataTable(CommandType.Text, q, p);
            return dt.TransformToObject<PasswordResetLog>();
        }

        public DbResponse Update(PasswordResetLog m)
        {
            string q = "Update PasswordResetLog Set IsUsed = 'True', ResetBrowser=@ResetBrowser,ResetDevice=@ResetDevice,ResetIPAddress=@ResetIPAddress,UsedDate=@UsedDate Where Id = @Id;";
            var p = m.PrepareSQLParameters<PasswordResetLog>();
            return db.ExecuteNonQuery(CommandType.Text, q, p);
        }

        public UserInfo GetUserByToken(string token)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@guid", token);
            string q = "Select u.* from PasswordResetLog l Inner Join [User] u on l.UserId = u.Id Where Guid = @guid;";
            var dt = db.ExecuteDataTable(CommandType.Text, q, p);
            var sysUser = new UserInfo();
            if(dt.Rows.Count > 0)
            {
                DataRow ro = dt.Rows[0];
                sysUser.Email = ro.Field<string>("Email");
                sysUser.Id = ro.Field<int>("Id");
                sysUser.UserName = ro.Field<string>("UserName");
                sysUser.Password = ro.Field<string>("Password");
                sysUser.Salt = ro.Field<string>("Salt");
                sysUser.IsActive = ro.Field<bool>("IsActive");
                return sysUser;
            }

            return null;
        }
    }
}
