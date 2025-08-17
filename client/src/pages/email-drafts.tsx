import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit, Calendar, Mail, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { THEME } from "@/lib/constants";
import { getEmailDrafts, getEmailSchedules, deleteEmailDraft, deleteEmailSchedule } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function EmailDrafts() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [drafts, setDrafts] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [draftsData, schedulesData] = await Promise.all([
        getEmailDrafts(),
        getEmailSchedules()
      ]);
      setDrafts(draftsData);
      setSchedules(schedulesData);
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể tải dữ liệu",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDraft = async (id: number) => {
    try {
      await deleteEmailDraft(id);
      toast({
        title: "Thành công",
        description: "Đã xóa draft thành công",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể xóa draft",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    try {
      await deleteEmailSchedule(id);
      toast({
        title: "Thành công",
        description: "Đã xóa lịch gửi thành công",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể xóa lịch gửi",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      pending: { label: "Chờ gửi", variant: "secondary" as const },
      scheduled: { label: "Đã lên lịch", variant: "default" as const },
      sent: { label: "Đã gửi", variant: "destructive" as const },
      cancelled: { label: "Đã hủy", variant: "outline" as const },
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, variant: "secondary" as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2" style={{ color: THEME.secondary }}>
            <Mail className="h-8 w-8" />
            Quản lý Email
          </h1>
          <p className="text-gray-500 mt-1">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation('/email-automation')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Email Automation
          </Button>
        </div>
        <h1 className="text-3xl font-bold flex items-center gap-2" style={{ color: THEME.secondary }}>
          <Mail className="h-8 w-8" />
          Quản lý Email
        </h1>
        <p className="text-gray-500 mt-1">
          Xem và quản lý các draft email và lịch gửi email đã tạo
        </p>
      </div>

      <Tabs defaultValue="drafts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="drafts" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Draft Email ({drafts.length})
          </TabsTrigger>
          <TabsTrigger value="schedules" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Lịch gửi ({schedules.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="drafts" className="space-y-4">
          {drafts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Edit className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">Chưa có draft email nào</p>
              </CardContent>
            </Card>
          ) : (
            drafts.map((draft: any) => (
              <Card key={draft.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{draft.name}</CardTitle>
                      <CardDescription>
                        Tiêu đề: {draft.subject}
                      </CardDescription>
                      <p className="text-sm text-gray-500 mt-1">
                        Tạo lúc: {formatDate(draft.createdAt)}
                      </p>
                      {draft.updatedAt && (
                        <p className="text-sm text-gray-500">
                          Cập nhật: {formatDate(draft.updatedAt)}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm whitespace-pre-line">
                      {draft.content.length > 300 
                        ? `${draft.content.substring(0, 300)}...` 
                        : draft.content
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="schedules" className="space-y-4">
          {schedules.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">Chưa có lịch gửi email nào</p>
              </CardContent>
            </Card>
          ) : (
            schedules.map((schedule: any) => (
              <Card key={schedule.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Lịch gửi #{schedule.id}
                      </CardTitle>
                      <CardDescription>
                        Gửi lúc: {formatDate(schedule.scheduledFor)}
                      </CardDescription>
                      <p className="text-sm text-gray-500 mt-1">
                        Tạo lúc: {formatDate(schedule.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(schedule.status)}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div>
                      <span className="font-medium">Người nhận:</span>
                      <p className="text-sm text-gray-600 mt-1">{schedule.recipients}</p>
                    </div>
                    {schedule.sentAt && (
                      <div>
                        <span className="font-medium">Đã gửi lúc:</span>
                        <p className="text-sm text-gray-600 mt-1">{formatDate(schedule.sentAt)}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}