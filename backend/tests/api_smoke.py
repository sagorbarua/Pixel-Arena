#!/usr/bin/env python3
"""HTTP integration tests against a disposable Development SQLite database only."""
import concurrent.futures, datetime as dt, json, os, re, sqlite3, sys, time, urllib.request, urllib.error, uuid
BASE=os.environ.get("API_URL","http://localhost:5050")
DB=os.environ.get("TEST_DB")
if not DB or not os.path.abspath(DB).endswith("pixelarena-test.db"):
    sys.exit("Set TEST_DB to a disposable file named pixelarena-test.db (never a real DB).")
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect)
checks=[]
def req(method,path,expected=200,body=None,token=None,raw=False):
    headers={"Accept":"application/json"}
    if body is not None: headers["Content-Type"]="application/json"
    if token: headers["Authorization"]="Bearer "+token
    r=urllib.request.Request(BASE+path,data=None if body is None else json.dumps(body).encode(),headers=headers,method=method)
    try: response=opener.open(r,timeout=30)
    except urllib.error.HTTPError as e: response=e
    status=response.code; data=response.read()
    allowed=expected if isinstance(expected,tuple) else (expected,)
    assert status in allowed, f"{method} {path}: expected {allowed}, got {status}: {data[:1000]!r}"
    checks.append((method,path,status))
    print(f"PASS {status:3} {method:6} {path}",flush=True)
    if raw:return data
    try:return json.loads(data)
    except (ValueError,UnicodeError):return data
def assert_true(x,message):
    assert x,message
    print("PASS assertion: "+message,flush=True)
def patch_db(sql,args):
    with sqlite3.connect(DB,timeout=10) as conn:conn.execute(sql,args)
def date_for(offset):
    return (dt.datetime.now(dt.timezone(dt.timedelta(hours=6))).date()+dt.timedelta(days=offset))
def booking(console,day,hour=10,duration=2,players=2):
    start=dt.datetime.combine(date_for(day),dt.time(hour),tzinfo=dt.timezone(dt.timedelta(hours=6)))
    return dict(consoleId=console,startTime=start.isoformat(),durationHours=duration,numberOfPlayers=players)
def token(x):return x["accessToken"]
def pay(b,t,status="success"):
    p=req("POST","/api/payments/create",body={"bookingId":b["bookingId"]},token=t)
    same=req("POST","/api/payments/create",body={"bookingId":b["bookingId"]},token=t)
    assert_true(same["paymentId"]==p["paymentId"],"checkout creation is idempotent")
    checkout=p["checkoutUrl"]; gid=checkout.rsplit("/",1)[1]
    req("GET","/api/payments/mock-checkout/"+gid,raw=True)
    req("GET","/api/payments/callback?paymentID="+gid+"&status="+status,302,raw=True)
    return req("GET","/api/payments/"+str(p["paymentId"]),token=t),gid
def run():
    req("GET","/health"); schema=req("GET","/openapi/v1.json"); req("GET","/scalar/v1",raw=True)
    req("GET","/api/consoles",401)
    req("POST","/api/auth/google",503,{"idToken":"invalid-test-token"})
    req("POST","/api/auth/google",400,{})
    req("POST","/api/auth/login",401,{"username":"demo","password":"wrong"})
    admin=token(req("POST","/api/auth/login",body={"username":"admin","password":"PixelAdminDemo!2026"}))
    demo=token(req("POST","/api/auth/login",body={"username":"demo","password":"PixelCustomerDemo!2026"}))
    suffix=uuid.uuid4().hex[:8]
    profile=req("POST","/api/auth/dev-google",body={"subject":"test-"+suffix,"email":suffix+"@example.test","name":"Test User"})
    incomplete=token(profile); assert_true(profile["requiresProfileCompletion"],"new identity requires profile")
    req("GET","/api/consoles",403,token=incomplete)
    req("POST","/api/auth/complete-profile",400,{"fullName":"Test User","username":"test"+suffix,"password":"Testing!123","phone":"12","age":8,"gender":"Female"},incomplete)
    profile_body={"fullName":"Test User","username":"demo","password":"Testing!123","phone":"01712345678","age":22,"gender":"Female"}
    req("POST","/api/auth/complete-profile",409,profile_body,incomplete)
    profile_body["username"]="test"+suffix
    customer=token(req("POST","/api/auth/complete-profile",body=profile_body,token=incomplete))
    req("GET","/api/auth/me",token=customer)
    req("PUT","/api/auth/profile",body={"fullName":"Updated Test","phone":"01812345678","age":23,"gender":"Female"},token=customer)
    req("POST","/api/auth/complete-profile",409,profile_body,customer)
    returning=req("POST","/api/auth/dev-google",body={"subject":"test-"+suffix,"email":suffix+"@example.test","name":"Test User"})
    assert_true(not returning["requiresProfileCompletion"],"returning identity gets full access")
    consoles=req("GET","/api/consoles",token=customer);assert_true(len(consoles)==6,"six seeded consoles")
    req("GET","/api/consoles/1",token=customer)
    req("GET","/api/consoles/99999",404,token=customer)
    req("GET","/api/pricing",token=customer)
    q=req("POST","/api/pricing/quote",body={"numberOfPlayers":4,"durationHours":5},token=customer)
    assert_true(q["totalAmount"]==1000,"server computes correct quote")
    req("POST","/api/pricing/quote",400,{"numberOfPlayers":5,"durationHours":1},customer)
    req("PUT","/api/pricing/1",403,{"hourlyRate":140},customer)
    req("PUT","/api/pricing/1",body={"hourlyRate":140},token=admin)
    req("PUT","/api/pricing/1",body={"hourlyRate":130},token=admin)
    new=req("POST","/api/consoles",201,{"name":"Test station","consoleType":"PS5","status":"Available"},admin)
    cid=new["consoleId"]
    req("PUT",f"/api/consoles/{cid}",body={"name":"Test maintenance","consoleType":"PS5","status":"Maintenance","maintenanceReason":"test"},token=admin)
    req("DELETE",f"/api/consoles/{cid}",204,token=admin)
    req("POST","/api/consoles",403,{"name":"bad","consoleType":"PS5","status":"Available"},customer)
    req("GET",f"/api/consoles/1/slots?date={date_for(1)}&durationHours=2",token=customer)
    req("GET",f"/api/consoles/1/slots?date={date_for(1)}&durationHours=6",400,token=customer)
    req("POST","/api/bookings",409,booking(5,1),customer)
    req("POST","/api/bookings",400,booking(1,1,22,2),customer)
    req("POST","/api/bookings",400,booking(1,-1),customer)
    req("POST","/api/bookings",400,booking(1,1,10,0),customer)
    b=req("POST","/api/bookings",201,booking(1,1),customer);bid=b["bookingId"]
    assert_true(b["status"]=="Pending" and b["totalAmount"]==300,"pending and server-calculated amount")
    req("POST","/api/bookings",409,booking(1,1,11),demo)
    req("GET",f"/api/bookings/{bid}",404,token=demo)
    req("GET",f"/api/bookings/{bid}",token=customer)
    req("GET","/api/bookings/my",token=customer)
    slots=req("GET",f"/api/consoles/1/slots?date={date_for(1)}&durationHours=1",token=customer)
    assert_true(not next(x for x in slots["slots"] if x["hour"]==10)["available"],"pending hold disables slot")
    req("POST","/api/payments/create",404,{"bookingId":bid},demo)
    p,gid=pay(b,customer);pid=p["paymentId"]
    assert_true(p["status"]=="Success" and p["invoiceNumber"],"verified success has invoice")
    req("GET","/api/payments/callback?paymentID="+gid+"&status=success",302,raw=True)
    p2=req("GET",f"/api/payments/{pid}",token=customer)
    assert_true(p2["invoiceNumber"]==p["invoiceNumber"],"callback replay preserves invoice")
    req("GET",f"/api/payments/{pid}",404,token=demo)
    req("GET","/api/payments/my",token=customer)
    pdf=req("GET",f"/api/invoices/{pid}/download",token=customer,raw=True)
    assert_true(pdf.startswith(b"%PDF"),"invoice is a real PDF")
    req("GET",f"/api/invoices/{pid}/download",404,token=demo)
    req("GET",f"/api/invoices/{pid}/download",token=admin,raw=True)
    req("DELETE","/api/consoles/1",409,token=admin)
    req("POST",f"/api/bookings/{bid}/cancel",404,token=demo)
    req("POST",f"/api/bookings/{bid}/cancel",token=customer)
    refunded=req("GET",f"/api/payments/{pid}",token=customer)
    assert_true(refunded["refundStatus"]=="Refunded","early cancellation refunds")
    req("GET",f"/api/invoices/{pid}/download",token=customer,raw=True)
    req("POST",f"/api/bookings/{bid}/cancel",409,token=customer)
    # Simultaneous overlapping holds: exactly one succeeds.
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        results=list(pool.map(lambda t:req("POST","/api/bookings",(201,409),booking(2,1),t),[customer,demo]))
    winner=[x for x in results if "bookingId" in x]
    assert_true(len(winner)==1,"simultaneous overlap yields exactly one successful hold")
    req("POST",f"/api/bookings/{winner[0]['bookingId']}/cancel",token=admin)
    # Failure/cancellation callbacks and expiry.
    for i,outcome in enumerate(["failure","cancel"],2):
        b=req("POST","/api/bookings",201,booking(1,i),customer)
        p,_=pay(b,customer,outcome)
        assert_true(p["status"]==("Failed" if outcome=="failure" else "Cancelled"),"gateway "+outcome+" mapped")
        req("GET",f"/api/invoices/{p['paymentId']}/download",404,token=customer)
    expired=req("POST","/api/bookings",201,booking(1,4),customer)
    patch_db("UPDATE Bookings SET ExpiresAt=? WHERE BookingId=?",("2000-01-01 00:00:00",expired["bookingId"]))
    req("POST","/api/admin/maintenance/sweep",token=admin)
    eb=req("GET",f"/api/bookings/{expired['bookingId']}",token=customer)
    assert_true(eb["status"]=="Expired","expiry sweep frees booking")
    req("POST","/api/payments/create",409,{"bookingId":expired["bookingId"]},customer)
    b=req("POST","/api/bookings",201,booking(1,4),customer)
    p,_=pay(b,customer)
    now=dt.datetime.now(dt.timezone.utc)
    fmt=lambda d:d.strftime("%Y-%m-%d %H:%M:%S")
    patch_db("UPDATE Bookings SET StartTime=?, EndTime=? WHERE BookingId=?",(fmt(now-dt.timedelta(minutes=10)),fmt(now+dt.timedelta(hours=1)),b["bookingId"]))
    req("POST",f"/api/bookings/{b['bookingId']}/cancel",409,token=customer)
    req("POST",f"/api/bookings/{b['bookingId']}/end",403,token=customer)
    ended=req("POST",f"/api/bookings/{b['bookingId']}/end",token=admin)
    assert_true(ended["status"]=="Completed","manual end changes state")
    b=req("POST","/api/bookings",201,booking(1,5),customer);pay(b,customer)
    patch_db("UPDATE Bookings SET StartTime=?, EndTime=? WHERE BookingId=?",(fmt(now-dt.timedelta(hours=3)),fmt(now-dt.timedelta(hours=1)),b["bookingId"]))
    req("POST","/api/admin/maintenance/sweep",token=admin)
    assert_true(req("GET",f"/api/bookings/{b['bookingId']}",token=customer)["status"]=="Completed","session completion sweep")
    b=req("POST","/api/bookings",201,booking(1,6),customer);p,_=pay(b,customer)
    patch_db("UPDATE Bookings SET StartTime=? WHERE BookingId=?",(fmt(now+dt.timedelta(minutes=15)),b["bookingId"]))
    req("POST",f"/api/bookings/{b['bookingId']}/cancel",token=customer)
    assert_true(req("GET",f"/api/payments/{p['paymentId']}",token=customer)["refundStatus"]=="None","late cancellation no refund")
    # Payment arriving after expiry must never re-open a slot.
    late=req("POST","/api/bookings",201,booking(1,7),customer)
    pending=req("POST","/api/payments/create",body={"bookingId":late["bookingId"]},token=customer)
    gid=pending["checkoutUrl"].rsplit("/",1)[1]
    patch_db("UPDATE Bookings SET ExpiresAt=? WHERE BookingId=?",("2000-01-01 00:00:00",late["bookingId"]))
    req("GET","/api/payments/callback?paymentID="+gid+"&status=success",302,raw=True)
    late_payment=req("GET",f"/api/payments/{pending['paymentId']}",token=customer)
    assert_true(late_payment["status"]=="Success" and late_payment["refundStatus"]=="Refunded","late payment refunded rather than confirming expired slot")
    assert_true(req("GET",f"/api/bookings/{late['bookingId']}",token=customer)["status"]=="Expired","late payment leaves slot expired")
    automatic=req("POST","/api/bookings",201,booking(1,8),customer)
    patch_db("UPDATE Bookings SET ExpiresAt=? WHERE BookingId=?",("2000-01-01 00:00:00",automatic["bookingId"]))
    deadline=time.monotonic()+25
    while time.monotonic()<deadline:
        state=req("GET",f"/api/bookings/{automatic['bookingId']}",token=customer)["status"]
        if state=="Expired":break
        time.sleep(2)
    assert_true(state=="Expired","background worker automatically expires a hold without manual sweep")
    req("GET","/api/admin/dashboard",403,token=customer)
    req("GET","/api/admin/dashboard",token=admin)
    req("GET","/api/admin/bookings?status=Completed&consoleId=1",token=admin)
    req("GET","/api/admin/payments",token=admin)
    req("GET","/api/admin/users?sort=hours&page=1&pageSize=10",token=admin)
    req("GET","/api/admin/users?page=0",400,token=admin)
    for group in ["daily","monthly","yearly"]:req("GET","/api/admin/income?group="+group,token=admin)
    req("GET","/api/admin/income?group=bad",400,token=admin)
    for export in ["users","payments","income"]:
        data=req("GET","/api/admin/export/"+export,token=admin,raw=True)
        assert_true(b"," in data,"CSV "+export+" generated")
    req("POST","/api/admin/maintenance/sweep",403,token=customer)
    uncovered=[]
    operations=0
    for path,methods in schema["paths"].items():
        pattern=re.sub(r"\{[^}]+\}","[^/]+",path)
        for method in methods:
            if method not in {"get","post","put","delete","patch"}:continue
            operations+=1
            if not any(m.lower()==method and re.fullmatch(pattern,p.split("?")[0],re.IGNORECASE) for m,p,_ in checks):
                uncovered.append(method.upper()+" "+path)
    assert_true(not uncovered,"all "+str(operations)+" OpenAPI operations exercised; uncovered="+str(uncovered))
    print(f"RESULT: {len(checks)} HTTP checks passed; {operations} OpenAPI operations exercised. All assertions passed.")
if __name__=="__main__":run()
