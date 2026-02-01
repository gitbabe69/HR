// Decompiled with JetBrains decompiler
// Type: DateMiti.GetDateMiti
// Assembly: DateMiti, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null
// MVID: BDE6278D-C49D-4E92-95C0-5E7D19A3AE3F
// Assembly location: D:\Workspace\Softech\MIS\SoftechERP\trunk\packages\DateMiti.dll

using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Xml;

namespace DateMiti
{
  public static class GetDateMiti
  {
    private static string separator;

    public static string Separator
    {
      get
      {
        return GetDateMiti.separator ?? CultureInfo.CreateSpecificCulture("en-US").DateTimeFormat.DateSeparator;
      }
      set
      {
        GetDateMiti.separator = value;
      }
    }

    public static string GetMiti(this DateTime? date)
    {
      if (!date.HasValue)
        return (string) null;
      DateTime date1 = date.Value.Date;
      try
      {
        TimeSpan timeSpan1 = new TimeSpan();
        int yy = date1.Year + 56;
        int mm = date1.Month + 8;
        if (mm > 12)
        {
          mm -= 12;
          ++yy;
        }
        DateTime[] month = GetDateMiti.GetMonth(yy, mm);
        TimeSpan timeSpan2 = month[1].Subtract(month[0]).Add(new TimeSpan(1, 0, 0, 0));
        int num = 1;
        while (month[0] != date1)
        {
          ++num;
          month[0] = month[0].AddDays(1.0);
        }
        if (num > timeSpan2.Days)
        {
          num -= timeSpan2.Days;
          ++mm;
          if (mm > 12)
          {
            mm -= 12;
            ++yy;
          }
        }
        return string.Format("{0}-{1}-{2}", (object) yy, (object) mm.ToString("00"), (object) num.ToString("00"));
      }
      catch
      {
        return (string) null;
      }
    }

        public static string GetMiti(this DateTime date)
        {
            if (date == DateTime.MinValue)
                return (string)null;
            DateTime date1 = date.Date;
            try
            {
                TimeSpan timeSpan1 = new TimeSpan();
                int yy = date1.Year + 56;
                int mm = date1.Month + 8;
                if (mm > 12)
                {
                    mm -= 12;
                    ++yy;
                }
                DateTime[] month = GetDateMiti.GetMonth(yy, mm);
                TimeSpan timeSpan2 = month[1].Subtract(month[0]).Add(new TimeSpan(1, 0, 0, 0));
                int num = 1;
                while (month[0] != date1)
                {
                    ++num;
                    month[0] = month[0].AddDays(1.0);
                }
                if (num > timeSpan2.Days)
                {
                    num -= timeSpan2.Days;
                    ++mm;
                    if (mm > 12)
                    {
                        mm -= 12;
                        ++yy;
                    }
                }
                return string.Format("{0}-{1}-{2}", (object)yy, (object)mm.ToString("00"), (object)num.ToString("00"));
            }
            catch
            {
                return (string)null;
            }
        }

        public static string GetMiti(this DateTime date, string separator = null)
    {
      GetDateMiti.Separator = separator ?? GetDateMiti.Separator;
      DateTime date1 = date.Date;
      try
      {
        TimeSpan timeSpan1 = new TimeSpan();
        int yy = date1.Year + 56;
        int mm = date1.Month + 8;
        if (mm > 12)
        {
          mm -= 12;
          ++yy;
        }
        DateTime[] month = GetDateMiti.GetMonth(yy, mm);
        TimeSpan timeSpan2 = month[1].Subtract(month[0]);
        timeSpan2 = timeSpan2.Add(new TimeSpan(1, 0, 0, 0));
        int num = 1;
        while (month[0] != date1)
        {
          ++num;
          month[0] = month[0].AddDays(1.0);
        }
        if (num > timeSpan2.Days)
        {
          num -= timeSpan2.Days;
          ++mm;
          if (mm > 12)
          {
            mm -= 12;
            ++yy;
          }
        }
        return string.Format("{0}{1}{2}{3}{4}", (object) yy, (object) GetDateMiti.Separator, (object) mm.ToString("00"), (object) GetDateMiti.Separator, (object) num.ToString("00"));
      }
      catch
      {
        return (string) null;
      }
    }

    public static DateTime GetDate(this string miti)
    {
      try
      {
        DateTime dateTime = new DateTime();
        int result1;
        int.TryParse(miti.Substring(0, 4), out result1);
        int result2;
        int.TryParse(miti.Substring(5, 2), out result2);
        int result3;
        int.TryParse(miti.Substring(8, 2), out result3);
        DateTime[] month1 = GetDateMiti.GetMonth(result1, result2);
        int year = month1[0].Year;
        int month2 = month1[0].Month;
        int day = month1[0].Day;
        TimeSpan timeSpan = month1[1].Subtract(month1[0]);
        timeSpan = timeSpan.Add(new TimeSpan(1, 0, 0, 0));
        if (result3 > timeSpan.Days)
          return DateTime.MinValue;
        dateTime = new DateTime(month1[0].Year, month1[0].Month, month1[0].Day);
        for (int index = 1; index < result3; ++index)
          dateTime = dateTime.AddDays(1.0);
        return dateTime;
      }
      catch
      {
        return DateTime.MinValue;
      }
    }

    public static int MitiValue(this string miti)
    {
      if (string.IsNullOrEmpty(miti))
        return 0;
      return miti.ExtractNumber();
    }

    private static int ExtractNumber(this string s)
    {
      s = s.TrimStart().Trim();
      string empty = string.Empty;
      int result = 0;
      for (int index = 0; index < s.Length; ++index)
      {
        if (char.IsDigit(s[index]) || s[index] == '.')
          empty += s[index].ToString();
      }
      if (empty.Length > 0)
        int.TryParse(empty, out result);
      return result;
    }

    public static int GetMitiValue(this DateTime date)
    {
      return date.GetMiti((string) null).MitiValue();
    }

    public static DateTime[] GetMonth(int yy, int mm)
    {
      DateTime[] dateTimeArray = new DateTime[2];
      int num = yy;
      XmlReader xmlReader = XmlReader.Create(typeof (GetDateMiti).Assembly.GetManifestResourceStream("DateMiti.Library." + (num - num % 10).ToString() + ".xml"));
      while (xmlReader.Read())
      {
        if (xmlReader.NodeType == XmlNodeType.Element && xmlReader.Name == "Year" && Convert.ToInt32(xmlReader.GetAttribute("yearid")) == yy)
        {
          while (xmlReader.Read())
          {
            if (xmlReader.NodeType == XmlNodeType.Element && xmlReader.Name == "Month" && Convert.ToInt32(xmlReader.GetAttribute("id")) == mm)
            {
              while (xmlReader.Read())
              {
                if (xmlReader.NodeType == XmlNodeType.Element && xmlReader.Name == "StartDate")
                {
                  xmlReader.Read();
                  string[] strArray = xmlReader.Value.Split('/');
                  dateTimeArray[0] = new DateTime(int.Parse(strArray[2]), int.Parse(strArray[0]), int.Parse(strArray[1]));
                }
                if (xmlReader.NodeType == XmlNodeType.Element && xmlReader.Name == "EndDate")
                {
                  xmlReader.Read();
                  string[] strArray = xmlReader.Value.Split('/');
                  dateTimeArray[1] = new DateTime(int.Parse(strArray[2]), int.Parse(strArray[0]), int.Parse(strArray[1]));
                  break;
                }
              }
              xmlReader.Close();
              return dateTimeArray;
            }
          }
        }
      }
      xmlReader.Close();
      return (DateTime[]) null;
    }

    public static Dictionary<DateTime, string> Dates(
      int yrFrom,
      int yrTo,
      string separator = "/")
    {
      Dictionary<DateTime, string> dictionary = new Dictionary<DateTime, string>();
      for (int yyyy = yrFrom; yyyy <= yrTo; ++yyyy)
      {
        for (int mm = 1; mm <= 12; ++mm)
        {
          int num = ((IEnumerable<DateTime>) GetDateMiti.DatesInMonth(yyyy, mm)).Count<DateTime>();
          for (int index = 1; index <= num; ++index)
          {
            string miti = string.Format("{0}{1}{2}{3}{4}", (object) yyyy, (object) separator, (object) mm.ToString("00"), (object) separator, (object) index.ToString("00"));
            DateTime date = miti.GetDate();
            dictionary.Add(date, miti);
          }
        }
      }
      return dictionary;
    }

    public static DateTime[] DatesInMonth(int yyyy, int mm)
    {
      DateTime[] month = GetDateMiti.GetMonth(yyyy, mm);
      int num1 = GetDateMiti.TotalDaysInMonth(yyyy, mm);
      List<DateTime> dateTimeList = new List<DateTime>();
      for (double num2 = 0.0; num2 < (double) num1; ++num2)
        dateTimeList.Add(month[0].AddDays(num2));
      return dateTimeList.ToArray();
    }

    public static int TotalDaysInMonth(int yyyy, int mm)
    {
      DateTime[] month = GetDateMiti.GetMonth(yyyy, mm);
      double totalDays = (month[1] - month[0]).TotalDays;
      string miti = month[1].GetMiti((string) null);
      return (int) Convert.ToInt16(miti.Substring(miti.Length - 2, 2));
    }

    public static List<DateInMonth> GetDateInMonth(int yyyy, int mm)
    {
      List<DateInMonth> dateInMonthList = new List<DateInMonth>();
      foreach (DateTime date in GetDateMiti.DatesInMonth(yyyy, mm))
      {
        DateInMonth dateInMonth = new DateInMonth()
        {
          Date = date,
          Miti = date.GetMiti((string) null),
          DateValueAD = date.Day,
          DateValueBS = (int) Convert.ToInt16(((IEnumerable<string>) date.GetMiti((string) null).Split('-')).LastOrDefault<string>()),
          DayOfWeek = date.DayOfWeek
        };
        dateInMonthList.Add(dateInMonth);
      }
      return dateInMonthList;
    }
  }
}
