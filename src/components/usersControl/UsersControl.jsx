import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUsers, getUsersByName, getUsersSelector } from "@/store/users";
import Loader from "@/components/loader/Loader";
import { ModalType } from "@/const";
import { Button, Divider, Flex, Typography, Row, Col } from "antd";
import SearchInput from "@/modules/search/SearchInput";
import { useTranslation } from "react-i18next";
import UserModal from "./UserModal";
import UsersTable from "./UsersTable";
import NotificationModal from "./NotificationModal";

import "./sass/users-control.scss";

function UsersControl() {
  const { t } = useTranslation();
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isSendNotificationModalOpen, setSendNotificationModalOpen] =
    useState(false);
  const dispatch = useDispatch();
  const users = useSelector(getUsersSelector);
  const { isLoading } = users;

  const updateUsersData = () => {
    dispatch(getUsers());
  };

  useEffect(() => {
    updateUsersData();
  }, [dispatch]);

  const findUser = (name) => {
    if (name) {
      const params = {
        name: name,
      };
      dispatch(getUsersByName(params));
    } else {
      dispatch(getUsers());
    }
  };

  return (
    <>
      <Loader show={isLoading} />
      <Row align="middle" justify="space-between" className="page-header-row">
        <Col>
          <Typography.Title level={2}>
            {t("COMMON.USER_MANAGEMENT")}
          </Typography.Title>
        </Col>
        <Col className="page-header-controls-col">
          <Flex gap="middle" align="center" wrap="wrap" className="page-header-controls">
            <SearchInput
              onChange={findUser}
              placeholder={t("PARTICIPANTS.FIND") + "..."}
            />
            <Flex gap="middle" wrap="wrap">
              <Button
                type="primary"
                onClick={() => setIsAddUserModalOpen(true)}
              >
                {t("COMMON.CREATE_USER")}
              </Button>
              <Button
                type="primary"
                onClick={() => setSendNotificationModalOpen(true)}
              >
                {t("COMMON.SEND_NOTIFICATION")}
              </Button>
            </Flex>
          </Flex>
        </Col>
      </Row>
      <Divider />
      <UsersTable />
      <UserModal
        type={ModalType.ADD}
        isOpen={isAddUserModalOpen}
        onOk={() => setIsAddUserModalOpen(false)}
        onCancel={() => setIsAddUserModalOpen(false)}
      />
      <NotificationModal
        isOpen={isSendNotificationModalOpen}
        onOk={() => setSendNotificationModalOpen(false)}
        onCancel={() => setSendNotificationModalOpen(false)}
      />
    </>
  );
}

export default UsersControl;
