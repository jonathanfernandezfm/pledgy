"use client";

import { Card, CardContent } from "@/components/ui/card";
import { type PledgeFormatted } from "@/schemas/UserPatreon";
import React from "react";

interface RoyaltyListProps {
  pledges: PledgeFormatted[];
}

const RoyaltyList: React.FC<RoyaltyListProps> = ({ pledges }: RoyaltyListProps) => {
  console.log(pledges.length);
  return (
    <div>
      {pledges?.map((patron) => (
        <Card key={patron.email} className="w-full">
          {patron.email}
          <CardContent className="flex items-center justify-between p-4">
            <div className="w-[400px] overflow-hidden text-ellipsis">
              <p className="text-xl font-semibold">{patron.name}</p>
              <p className="italic text-gray-700">{patron.email}</p>
            </div>
            <div>
              <p>{patron.start_time}</p>
              {/* <p className="italic text-gray-700">{patron.monthsAsPatron} months</p> */}
            </div>
            <div className="">
              <p className="font-semibold">Sent months</p>
              <p>
                {/* {users
                  .filter((u) => u.user_email === patron.email)
                  .map((u) => u.month)
                  .join(", ") || "None"} */}
              </p>
            </div>
            <div>
              <p></p>
            </div>
            <div className="flex gap-8">
              <div>
                <p>Reward month</p>
                {/* <p className="font-semibold">{patron.rewardMonth && Object.keys(rewards).includes(patron.rewardMonth) ? patron.rewardMonth : patron.rewardMonth ? "All unlocked" : "None"}</p> */}
              </div>
              {/* <SendEmailButton
                disabled={
                  !(patron.rewardMonth && Object.keys(rewards).includes(patron.rewardMonth)) || !!users.find((u) => u.user_email === patron.email && u.month === calculateStartMonth(new Date()))
                }
                patron={patron}
              /> */}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default RoyaltyList;
